// Script de la landing. Antes iba en línea en index.html; ahora lo pide el
// cargador de index.html solo cuando se muestra la landing (html.landing).
// Quien tiene sesión, la PWA instalada o la app nativa no lo baja nunca.
// La landing vive delante del login solo si el script de <head> puso
// html.landing. Todo lo de acá es adorno: si algo falla, «Entrar» sigue
// funcionando porque solo quita esa clase. Va en una función (no en un
// bloque) para que ningún nombre de acá llegue al ámbito global de la app.
(function(){
const raiz=document.documentElement,lp=document.getElementById('landing');
if(lp&&raiz.classList.contains('landing')){
const reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const coma=x=>x.toFixed(1).replace('.',',');
let activa=true;
function entrar(profe){
  activa=false;
  raiz.classList.remove('landing');
  try{if(typeof applyTheme==='function')applyTheme();}catch(e){}
  try{window.scrollTo(0,0);}catch(e){}
  try{if(typeof track==='function')track('landing_entrar',{profe:!!profe});}catch(e){}
  if(profe&&typeof alternarEntradaProfesor==='function'){try{alternarEntradaProfesor();}catch(e){}}
}
/* Paso al login (Lucas 15-12): la pantalla se va a negro, el logo crece
   con un brillo y, ya cambiada la pantalla, se abre hacia el login (~1 s).
   Con movimiento reducido es solo un fundido. */
let saliendo=false;
function entrarAnimado(profe){
  if(saliendo)return;
  const reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(typeof document.body.animate!=='function'){entrar(profe);return;}
  saliendo=true;
  const v=document.createElement('div');v.className='lp-salida';v.setAttribute('aria-hidden','true');
  const logo=document.createElement('div');logo.className='lp-salida-logo';logo.appendChild(document.createElement('i'));
  const img=document.createElement('img');img.alt='';img.width=96;img.height=96;
  /* El mismo logo.svg de la barra (misma URL sellada, sin otra copia). */
  const marca=lp.querySelector('.lp-marca img');img.src=marca?marca.src:'logo.svg';
  logo.appendChild(img);v.appendChild(logo);document.body.appendChild(v);
  const fin=()=>{try{v.remove();}catch(e){}saliendo=false;};
  if(reduce){
    v.classList.add('lp-salida-sola');
    v.animate([{opacity:0},{opacity:1}],{duration:180,fill:'forwards'}).finished.then(()=>{
      entrar(profe);
      v.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}).finished.then(fin,fin);
    },()=>{entrar(profe);fin();});
    return;
  }
  v.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out',fill:'forwards'});
  logo.animate([{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.5},{opacity:1,transform:'scale(1.35)'}],{duration:640,delay:90,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'})
   .finished.then(()=>{
     entrar(profe);
     logo.animate([{opacity:1,transform:'scale(1.35)'},{opacity:0,transform:'scale(3)'}],{duration:380,easing:'cubic-bezier(.45,0,.15,1)',fill:'forwards'});
     v.animate([{opacity:1},{opacity:0}],{duration:360,delay:80,easing:'ease-in',fill:'forwards'}).finished.then(fin,fin);
   },()=>{entrar(profe);fin();});
}
lp.querySelectorAll('[data-lp-entrar]').forEach(b=>b.addEventListener('click',()=>entrarAnimado(b.hasAttribute('data-lp-profe'))));

/* Menú: «Funciones» abre su submenú; en el celular todo va en un panel.
   Se navega con scroll dentro de la landing, sin tocar el hash de la app. */
const nav=lp.querySelector('.lp-nav'),sub=lp.querySelector('.lp-sub'),subBtn=sub&&sub.querySelector('.lp-mlink'),hamb=document.getElementById('lp-hamb');
function cerrarMenus(){if(sub){sub.classList.remove('lp-abierto');subBtn.setAttribute('aria-expanded','false');}if(nav){nav.classList.remove('lp-abierto');hamb.setAttribute('aria-expanded','false');}}
if(subBtn)subBtn.addEventListener('click',e=>{e.stopPropagation();const ab=!sub.classList.contains('lp-abierto');sub.classList.toggle('lp-abierto',ab);subBtn.setAttribute('aria-expanded',String(ab));});
if(hamb)hamb.addEventListener('click',e=>{e.stopPropagation();const ab=!nav.classList.contains('lp-abierto');nav.classList.toggle('lp-abierto',ab);hamb.setAttribute('aria-expanded',String(ab));});
lp.querySelectorAll('[data-lp-ir]').forEach(b=>b.addEventListener('click',()=>{
  const s=document.getElementById(b.dataset.lpIr);cerrarMenus();
  if(s){s.classList.add('lp-vis');s.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});}
  try{if(typeof track==='function')track('landing_menu',{a:b.dataset.lpIr});}catch(e){}
}));
lp.addEventListener('click',e=>{if(nav&&!nav.contains(e.target))cerrarMenus();});
lp.addEventListener('keydown',e=>{if(e.key==='Escape'){const ab=(sub&&sub.classList.contains('lp-abierto'))||(nav&&nav.classList.contains('lp-abierto'));cerrarMenus();if(ab)(hamb&&hamb.offsetParent?hamb:subBtn).focus();}});

/* Cifras en vivo: la misma RPC pública del login (solo agregados). Con
   `ritmo` (por segundo, de la última hora) siguen subiendo entre refrescos. */
const fmt=n=>Math.floor(n).toLocaleString('es-CL');
function rodillo(b,txt){
  if(b.dataset.lpTxt===txt)return;
  b.dataset.lpTxt=txt;
  if(b.childElementCount!==txt.length||b.querySelector('.lp-dig')===null)
    b.innerHTML=[...txt].map(c=>/\d/.test(c)?'<span class="lp-dig" aria-hidden="true"><i>'+'0123456789'.split('').map(d=>'<u>'+d+'</u>').join('')+'</i></span>':'<span aria-hidden="true">'+c+'</span>').join('');
  [...txt].forEach((c,i)=>{const s=b.children[i];if(s&&/\d/.test(c)&&s.firstChild)s.firstChild.style.transform='translateY(-'+(+c*1.2)+'em)';});
  b.setAttribute('aria-label',txt);
}
async function cifras(){
  const cli=typeof supabaseClient!=='undefined'?supabaseClient:null;
  if(!cli)return;
  let d=null;
  try{const r=await cli.rpc('estadisticas_publicas');if(!r.error)d=r.data;}catch(e){}
  if(!d||!(Number(d.cuentas)>=100))return;
  const caja=document.getElementById('lp-vivo');
  const els=[...caja.querySelectorAll('[data-lp-cifra]')];
  const base=Date.parse(d.actualizado_at||'')||Date.now(),ritmo=d.ritmo&&typeof d.ritmo==='object'?d.ritmo:null;
  const valor=k=>{const v=Number(d[k])||0,r=ritmo?Math.max(0,Number(ritmo[k])||0):0;return v+r*Math.max(0,(Date.now()-base)/1000);};
  caja.hidden=false;
  if(ritmo)document.getElementById('lp-punto').hidden=false;
  /* Parten un poco abajo y suben a saltos, a ratos al azar, hasta la cifra
     real. Lo que se muestra nunca pasa de la cifra real: después de alcanzarla
     solo sube al ritmo real de la última hora. */
  const debe={};
  els.forEach(b=>{const k=b.dataset.lpCifra,v=valor(k);debe[k]=reduce?0:Math.min(v*.02,k==='cuentas'?45:k==='ramos'?220:900);rodillo(b,fmt(v-debe[k]));});
  const salto=b=>{
    if(!activa)return;
    const k=b.dataset.lpCifra;
    if(debe[k]>0){const paso=Math.max(1,debe[k]*(.08+Math.random()*.22));debe[k]=Math.max(0,debe[k]-paso);}
    rodillo(b,fmt(valor(k)-debe[k]));
    if(debe[k]>0||ritmo)setTimeout(()=>salto(b),(debe[k]>0?700:1500)+Math.random()*(debe[k]>0?2200:3500));
  };
  if(!reduce)els.forEach((b,i)=>setTimeout(()=>salto(b),500+i*350+Math.random()*600));
  else if(ritmo)setInterval(()=>{if(activa)els.forEach(b=>rodillo(b,fmt(valor(b.dataset.lpCifra))));},4000);
}
if(document.readyState==='complete')cifras();else window.addEventListener('load',cifras);

/* El Excel encima de la ficha: se ve el ramo solo mientras pasa el cursor (o
   el dedo), con una estela que se va cerrando. Nunca queda borrado. */
const esc=document.getElementById('lp-escena'),cv=document.getElementById('lp-lienzo'),aro=document.getElementById('lp-aro'),pista=document.getElementById('lp-pista');
const ctx=cv&&cv.getContext?cv.getContext('2d'):null,buf=document.createElement('canvas'),bctx=buf.getContext?buf.getContext('2d'):null;
const FILAS=[['','A','B','C','D','E'],['1','Ramo','Nota','%','Pond.','???'],['2','Solemne','5,5','30%','1,65',''],['3','Control 1','3,2','10','0,32','ojo'],['4','Control 2','','10%','#¡REF!',''],['5','Tareas','','15%','#¡VALOR!',''],['6','Examen','','35','=B6*D6',''],['7','TOTAL','','110%','#¡DIV/0!','¿?'],['8','','','','',''],['9','¿necesito?','=(4-E7)/','','','preguntar'],['10','','','','',''],['11','cálculo II','4,1','','???',''],['12','lab','6,0','6,8','',''],['13','','','','',''],['14','¿eximición?','','','',''],['15','','','','',''],['16','FINAL','#N/A','','',''],['17','','','','',''],['18','','','','',''],['19','','','','',''],['20','','','','',''],['21','','','','','']];
const VIDA=reduce?260:720;
let W=0,H=0,DPR=1,rastro=[],dentro=null,girando=false,visto=false;
function dibujar(){
  if(!ctx||!bctx)return;
  const r=esc.getBoundingClientRect();
  /* Portada oculta (ya entró): la escena mide 0×0 y un lienzo de tamaño cero
     hace lanzar a drawImage. No se toca nada; se redibuja cuando vuelva a medir. */
  if(!r.width||!r.height)return;
  DPR=Math.min(2,window.devicePixelRatio||1);
  W=r.width;H=r.height;cv.width=buf.width=Math.round(W*DPR);cv.height=buf.height=Math.round(H*DPR);
  const c=bctx;c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#fff';c.fillRect(0,0,W,H);
  const fh=28,c0=30,cw=(W-c0)/5;c.textBaseline='middle';
  FILAS.forEach((f,i)=>f.forEach((v,j)=>{
    const x=j?c0+(j-1)*cw:0,y=i*fh,w=j?cw:c0;
    if(y>H)return;
    let fondo=null,tinta='#222';
    if(!i||!j){fondo='#f0f0f0';tinta='#666';}
    else if(/#/.test(v))tinta='#c00';
    else if(/\?/.test(v))fondo='#fff2a8';
    else if(v==='5,5'||v==='6,0')fondo='#c6efce';
    else if(v==='3,2')fondo='#ffc7ce';
    if(fondo){c.fillStyle=fondo;c.fillRect(x,y,w,fh);}
    c.strokeStyle='#d4d4d4';c.strokeRect(x+.5,y+.5,w,fh);
    if(v){c.save();c.beginPath();c.rect(x,y,w,fh);c.clip();c.fillStyle=tinta;c.font=(/#/.test(v)?'bold ':'')+'12px Calibri, Arial, sans-serif';c.textAlign=(!i||!j)?'center':'left';c.fillText(v,(!i||!j)?x+w/2:x+6,y+fh/2);c.restore();}
  }));
  for(let y=FILAS.length*fh;y<H;y+=fh){c.strokeStyle='#d4d4d4';c.strokeRect(.5,y+.5,c0,fh);for(let k=0;k<5;k++)c.strokeRect(c0+k*cw+.5,y+.5,cw,fh);}
  pintar();
}
function pintar(){
  /* Un lienzo de 0 px (escena de menos de medio píxel al girar o esconder la
     portada) hace lanzar a drawImage «The object is in an invalid state». */
  if(!ctx||!buf.width||!buf.height||!cv.width||!cv.height)return;
  const ahora=performance.now();
  rastro=rastro.filter(p=>ahora-p.t<VIDA);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(buf,0,0);
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalCompositeOperation='destination-out';
  for(const p of rastro){const a=1-(ahora-p.t)/VIDA;ctx.globalAlpha=Math.min(1,a*1.4);ctx.beginPath();ctx.arc(p.x,p.y,p.r*(.35+.65*a),0,Math.PI*2);ctx.fill();}
  if(dentro){ctx.globalAlpha=1;ctx.beginPath();ctx.arc(dentro.x,dentro.y,dentro.r,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function girar(){
  if(!activa){girando=false;return;}
  pintar();
  if(dentro||rastro.length)requestAnimationFrame(girar);else girando=false;
}
function seguir(x,y,r){
  const u=rastro[rastro.length-1],t=performance.now();
  if(u){const d=Math.hypot(x-u.x,y-u.y),n=Math.min(24,Math.floor(d/10));for(let i=1;i<=n;i++)rastro.push({x:u.x+(x-u.x)*i/(n+1),y:u.y+(y-u.y)*i/(n+1),r,t});}
  rastro.push({x,y,r,t});dentro={x,y,r};
  aro.style.transform='translate('+x+'px,'+y+'px)';aro.style.opacity=1;pista.style.opacity=0;
  if(!visto){visto=true;try{if(typeof track==='function')track('landing_excel');}catch(e){}}
  if(!girando){girando=true;requestAnimationFrame(girar);}
}
if(ctx&&bctx&&esc){
  const tactil=!!(window.matchMedia&&matchMedia('(hover: none)').matches);
  pista.querySelector('span').textContent=tactil?'Mantén el dedo y arrástralo':'Pasa el cursor por tu Excel';
  dibujar();
  let ancho=W;
  window.addEventListener('resize',()=>{const r=esc.getBoundingClientRect();if(!r.width||!r.height)return;if(Math.abs(r.width-ancho)>2||Math.abs(r.height-H)>2){ancho=r.width;dibujar();}});
  const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
  const radio=e=>e.pointerType==='mouse'?58:52;
  const soltar=()=>{dentro=null;aro.style.opacity=0;if(!girando){girando=true;requestAnimationFrame(girar);}};
  /* Mouse y lápiz: con pointer events. Dedo: con touch events, para que un
     deslizón vertical rápido siga haciendo scroll y no deje a nadie pegado en
     el Excel; si el dedo se queda un momento o va de lado, raspa. */
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;const [x,y]=pos(e);seguir(x,y,radio(e));});
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;if(e.pointerType!=='mouse'&&!e.buttons&&!dentro)return;const [x,y]=pos(e);seguir(x,y,radio(e));});
  cv.addEventListener('pointerup',e=>{if(e.pointerType==='pen')soltar();});
  cv.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')soltar();});
  let tq=null;
  const tpos=t=>{const r=cv.getBoundingClientRect();return [t.clientX-r.left,t.clientY-r.top];};
  cv.addEventListener('touchstart',e=>{if(e.touches.length!==1){tq=null;return;}const t=e.touches[0];tq={x:t.clientX,y:t.clientY,t:performance.now(),modo:null};
    tq.hold=setTimeout(()=>{if(tq&&!tq.modo){tq.modo='raspa';const [x,y]=tpos(t);seguir(x,y,52);}},170);},{passive:true});
  cv.addEventListener('touchmove',e=>{if(!tq)return;const t=e.touches[0];
    if(!tq.modo){const dx=Math.abs(t.clientX-tq.x),dy=Math.abs(t.clientY-tq.y);if(dx<6&&dy<6)return;tq.modo=dx>dy?'raspa':'scroll';clearTimeout(tq.hold);}
    if(tq.modo==='raspa'){if(e.cancelable)e.preventDefault();const [x,y]=tpos(t);seguir(x,y,52);}},{passive:false});
  const fin=()=>{if(tq){clearTimeout(tq.hold);if(tq.modo==='raspa')soltar();}tq=null;};
  cv.addEventListener('touchend',fin);cv.addEventListener('touchcancel',fin);
}

/* Busca tu ramo: lee los programas que ya trae la app (data.js). Se arma
   recién al escribir, cuando data.js ya cargó. */
/*CAT*/
function armarCatalogo(){
  const out=[];
  // Son const de data.js: se ven por su nombre, no como window.X. Sin eval (CSP).
  const SIG=typeof SIGLAS_UC!=='undefined'?SIGLAS_UC:null,CUR=typeof CURSOS_UC!=='undefined'?CURSOS_UC:null,PRE=typeof PRESETS_POR_TENANT!=='undefined'?PRESETS_POR_TENANT:null;
  const evalsDe=def=>{const ev=Array.isArray(def)?def:(def&&def.evals);return Array.isArray(ev)&&ev.length?ev.filter(e=>Array.isArray(e)&&typeof e[1]==='number').map(([n,p,x])=>[n,p,(x&&x.slots)||1]):null;};
  const reglasDe=def=>{if(!def||Array.isArray(def))return [];const r=[];
    if(def.grupos&&def.grupos.length)r.push('Mínimos para aprobar');
    if(def.reprobarPorCantidad&&def.reprobarPorCantidad.length)r.push('Reprobación por cantidad');
    if(def.ausenciasJustificadas)r.push('Ausencias justificadas');
    if(def.bonus)r.push('Décimas extra');
    if(def.recuperativo)r.push('Recuperativo');
    if(def.formulasCondicionales&&def.formulasCondicionales.length)r.push('Ponderación condicional');
    if(def.limiteAusencias)r.push('Límite de ausencias');
    return r;};
  const siglaPorNombre={};
  if(SIG)Object.values(SIG).forEach(m=>Object.entries(m||{}).forEach(([n,s])=>{if(!siglaPorNombre[n])siglaPorNombre[n]=s;}));
  if(CUR)CUR.forEach(([s,n])=>{if(!siglaPorNombre[n])siglaPorNombre[n]=s;});
  if(PRE)Object.entries(PRE).forEach(([t,ps])=>Object.entries(ps||{}).forEach(([n,def])=>{
    const e=evalsDe(def);if(!e)return;
    out.push({u:t,n,s:t==='uc'?(siglaPorNombre[n]||''):'',e,r:reglasDe(def),seccion:!!(def&&def.coordinado===false)});
  }));
  return out;
}
/*FIN-CAT*/
let cat=null;
const catalogo=()=>cat||(cat=window.__LP_CATALOGO||armarCatalogo());
const sinTilde=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const COLOR_U={uc:['#173F8A','#FEC60D','UC'],fen:['#004B93','#fff','FEN'],uai:['#1D1E20','#fff','UAI'],uandes:['#E00034','#fff','UA'],udd:['#005293','#fff','UDD'],uach:['#4f5562','#fff','UACh']};
const NOMBRE_U={uc:'UC',fen:'FEN UChile',uai:'UAI',uandes:'UAndes',udd:'UDD',uach:'UACh'};
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const q=document.getElementById('lp-q'),sug=document.getElementById('lp-sug'),rf=document.getElementById('lp-rficha');
let hallados=[],marcado=0,buscado=false;
function buscar(){
  const t=sinTilde(q.value.trim());
  if(t.length<2){hallados=[];sug.innerHTML='';q.removeAttribute('aria-activedescendant');return;}
  const pts=c=>{const s=sinTilde(c.s),n=sinTilde(c.n);return s===t?0:s.startsWith(t)?1:n.startsWith(t)?2:n.includes(t)?3:s.includes(t)?4:9;};
  hallados=catalogo().map(c=>[pts(c),c]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||a[1].n.localeCompare(b[1].n)).slice(0,5).map(x=>x[1]);
  marcado=0;
  sug.innerHTML=hallados.length?hallados.map((c,i)=>{const k=COLOR_U[c.u]||['var(--lp-teal)','#fff',c.u.toUpperCase()];
    return '<button type="button" role="option" id="lp-op-'+i+'" aria-selected="'+(i===0)+'" data-i="'+i+'" style="--u:'+k[0]+';--u-t:'+k[1]+'"><i>'+escH(k[2])+'</i><span><b>'+escH(c.n)+'</b><small>'+escH((c.s?c.s+' · ':'')+(NOMBRE_U[c.u]||c.u.toUpperCase()))+'</small></span></button>';}).join('')
    :'<p class="lp-nota">No lo tenemos con programa todavía. En la app lo agregas igual y tus compañeros completan las ponderaciones.</p>';
  if(hallados.length)q.setAttribute('aria-activedescendant','lp-op-0');
  if(!buscado){buscado=true;try{if(typeof track==='function')track('landing_busca');}catch(e){}}
}
function mostrar(c){
  const k=COLOR_U[c.u]||['var(--lp-teal)','#fff',c.u.toUpperCase()],tot=c.e.reduce((a,e)=>a+e[1],0)||100;
  rf.innerHTML='<div class="lp-rcab" style="--u:'+k[0]+';--u-t:'+k[1]+'"><i>'+escH(k[2])+'</i><div><h3>'+escH(c.n)+'</h3><small>'+escH((c.s?c.s+' · ':'')+'Programa oficial · '+(NOMBRE_U[c.u]||c.u.toUpperCase()))+'</small></div></div>'
    +c.e.slice(0,7).map(([n,p,sl],i)=>'<div class="lp-reval" style="--i:'+i+';--p:'+Math.max(2,p/tot*100).toFixed(1)+'%"><span>'+escH(n)+(sl>1?' <em>· '+sl+' notas</em>':'')+'</span><b>'+String(p).replace('.',',')+'%</b><i></i></div>').join('')
    +(c.e.length>7?'<p class="lp-nota">Y '+(c.e.length-7)+' evaluaciones más.</p>':'')
    +(c.r.length?'<div class="lp-rreglas">'+c.r.map(r=>'<span>'+escH(r)+'</span>').join('')+'</div>':'')
    +'<p class="lp-rpie">'+(c.seccion?'Ramo no coordinado: en la app eliges tu sección y te llega el programa de tu profe. ':'')+'Al agregarlo en la app, queda listo para anotar tus notas.</p>';
  /* En el celular la ficha queda bajo las sugerencias: se acerca sola, o parece
     que el toque no hizo nada. */
  const r=rf.getBoundingClientRect();
  if(r.top>lp.clientHeight*.6)rf.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
}
function marcar(i){
  const bs=[...sug.querySelectorAll('button')];if(!bs.length)return;
  marcado=(i+bs.length)%bs.length;bs.forEach((b,j)=>b.setAttribute('aria-selected',String(j===marcado)));
  q.setAttribute('aria-activedescendant','lp-op-'+marcado);
}
if(q){
  q.addEventListener('input',buscar);
  q.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();marcar(marcado+1);}
    else if(e.key==='ArrowUp'){e.preventDefault();marcar(marcado-1);}
    else if(e.key==='Enter'&&hallados[marcado]){e.preventDefault();mostrar(hallados[marcado]);}
  });
  sug.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b){marcar(+b.dataset.i);mostrar(hallados[+b.dataset.i]);}});
  lp.querySelectorAll('[data-lp-q]').forEach(b=>b.addEventListener('click',()=>{q.value=b.dataset.lpQ;buscar();if(hallados[0])mostrar(hallados[0]);}));
}

/* Reseñas reales del App Store (texto tal cual). */
(()=>{
/* Reseñas reales del App Store de Chile, leídas de su página pública
   (apps.apple.com/cl/app/id6834207639) el 23-12-2026, sin la de Lucas, que es
   del equipo. Al llegar más, agregarlas aquí con su texto tal cual y poner al
   día nota y total. Google Play todavía no muestra reseñas. */
const R={"nota": 4.8, "n": 19, "lista": [
  {"r": 5, "t": "Muy buena", "b": "Muy buena aplicación. Muy fácil de usar y ayuda mucho a organizarse. 100% recomendada", "n": "mlarenasl", "f": "2026-12-15T03:42:10Z"},
  {"r": 5, "t": "10/10", "b": "tremenda app, me ayudó a organizar mi semestre y tener claras mis notas y ponderaciones", "n": "mariano_donoso", "f": "2026-12-14T00:48:50Z"},
  {"r": 5, "t": "Súper útil", "b": "Realmente la mejor opción a la hora de poner tus notas para la universidad. Ninguna se asemeja a esta.\n100% recomendada", "n": "Cual apodo no esta en uso??", "f": "2026-12-14T00:25:39Z"},
  {"r": 5, "t": "Comentario", "b": "Muy buena aplicación! Me encantó me ayudó mucho este semestre", "n": "j_ortizw", "f": "2026-12-11T09:35:57-08:00"},
  {"r": 5, "t": "Gran aplicación", "b": "Funciona muy bien para ver notas, profesores y estadísticas.", "n": "cvender", "f": "2026-12-09T15:20:55-08:00"},
  {"r": 5, "t": "👍", "b": "Buena aplicación, mejoren la uai", "n": "Dj_Ruiz", "f": "2026-12-09T17:34:52-08:00"}]};
const ESTR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const est=n=>'<span class="lp-estrellas" role="img" aria-label="'+n+' de 5 estrellas">'+ESTR.repeat(n)+'</span>';
document.querySelectorAll('#landing .lp-estrellas[data-n]').forEach(e=>{e.innerHTML=ESTR.repeat(+e.dataset.n);e.setAttribute('role','img');e.setAttribute('aria-label',e.dataset.n+' de 5 estrellas');});
const fecha=f=>new Date(f).toLocaleDateString('es-CL',{day:'numeric',month:'short'});
const tarjeta=(r,cls)=>'<article class="lp-res '+(cls||'')+'">'+est(r.r)+'<b>'+esc(r.t)+'</b><p>'+esc(r.b)+'</p><small>'+esc(r.n)+' · '+fecha(r.f)+'</small></article>';
const coma=x=>x.toFixed(1).replace('.',',');
/* La nota promedio llena las estrellas en proporción: con 4,8 la última no va completa. */
const estNota=n=>'<span class="lp-estrellas lp-estrellas-nota" role="img" aria-label="'+coma(n)+' de 5 estrellas">'+[0,1,2,3,4].map(i=>'<i style="--lleno:'+Math.round(Math.max(0,Math.min(1,n-i))*100)+'%">'+ESTR+ESTR+'</i>').join('')+'</span>';
/* A · cinta: se repite la lista hasta llenar dos vueltas */
const ci=document.getElementById('lp-cintas');
if(ci){const fila=(l)=>{let x=l.slice();while(x.length<8)x=x.concat(l);return x.concat(x).map(r=>tarjeta(r,'lp-glass')).join('');};
  const a=R.lista,b=R.lista.slice().reverse();ci.innerHTML='<div class="lp-cinta-r">'+fila(a)+'</div><div class="lp-cinta-r">'+fila(b)+'</div>';}
document.querySelectorAll('[data-rnota]').forEach(e=>e.innerHTML=estNota(R.nota)+'<b>'+coma(R.nota)+'</b><span>en el App Store · '+R.n+' calificaciones</span>');
})();

/* Logos de «Funciona con» apilados: con el cursor (o un toque) se separan
   y quedan flotando (Lucas 15-12). */
(()=>{const p=document.getElementById('lp-ag-pila');if(!p)return;
/* Se abren al pasar el cursor o con un toque. Se cierran solos un rato
   después (Lucas 15-12): 2,5 s tras sacar el cursor, o cuando la pila sale
   de la pantalla (en el celular no hay cursor que salga). */
let t=0;const abrir=()=>{clearTimeout(t);p.classList.add('lp-abre');};
const cerrar=()=>{clearTimeout(t);p.classList.remove('lp-abre');};
/* La salida se mide en todo el bloque: las tarjetas flotan y, si se mide en
   la pila, un cursor quieto «sale» solo cuando la tarjeta sube. */
const zona=p.closest('.lp-ag-con')||p;
p.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')abrir();});
zona.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')clearTimeout(t);});
zona.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&p.classList.contains('lp-abre')){clearTimeout(t);t=setTimeout(cerrar,2500);}});
p.addEventListener('click',abrir);
if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)cerrar();})).observe(p);})();

/* Estudia con tu agente (Lucas 13-12). Conversaciones de ejemplo; las
   herramientas nombradas son las del conector de GradeHub (functions/mcp). */
(()=>{
const conv=document.getElementById('lp-ag-conv');if(!conv)return;
const reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const C=[
 {k:['notas','fechas','ramos','programa'],m:[['yo','Revisa GradeHub y dime en qué me conviene invertir mi esfuerzo hoy.'],['ia','Tienes dos ramos en riesgo y esta semana hay prueba en ambos: el <b>examen de Cálculo I</b> el miércoles, que pesa 30% y necesitas un 4,6, y la <b>I3 de Microeconomía</b> el jueves, que pesa 20%. Cálculo pesa mucho más, así que hoy y mañana van para Cálculo. El jueves temprano salvamos lo que se pueda de Micro: con un 3,6 en la I3 todavía llegas al examen.','estado del semestre · qué necesito para aprobar · evaluaciones próximas']]},
 {k:['notas','fechas','programa','canvas'],m:[['yo','Revisa en GradeHub cómo voy en Micro y qué nota necesito en la próxima prueba. Con eso, ármame un plan de estudio.'],['ia','Vas con <b>3,9</b> y tu próxima prueba es la <b>I3 del jueves</b> (20%): necesitas un <b>3,6</b> para llegar al examen. Según el programa entran los capítulos 7 a 9, y en Canvas tu profe avisó que viene monopolio. Plan: <b>hoy</b> competencia perfecta, <b>mañana</b> monopolio con la guía 6 y <b>miércoles</b> la prueba del año pasado. Te dejé un aviso en Inicio para el miércoles.','ver ramo · qué necesito para aprobar · evaluaciones próximas · Canvas · dejar aviso']]},
 {k:['notas','programa','ramos'],m:[['yo','Mira en GradeHub cuánto necesito en el examen de Cálculo I para pasar.'],['ia','Con tus notas de hoy necesitas <b>4,6</b> en el examen, que pesa 30%, calculado con las reglas de tu U. Si sacas 4,0 quedas con 3,8 final.','qué necesito para aprobar · simular']]},
 {k:['notas','canvas'],m:[['yo','Me saqué un 5,8 en el control 4 de Cálculo. Anótalo en GradeHub y dime cómo quedo.'],['ia','Listo, quedó como <b>propuesta</b>: confírmala en GradeHub y tu promedio se actualiza. Con ese 5,8, lo que necesitas en el examen baja de 4,6 a <b>4,3</b>. También vi en Canvas la nota del control 3 de Micro: ¿te la propongo?','proponer notas · qué necesito para aprobar · Canvas']]}];
const ctx=[...document.querySelectorAll('#lp-ag-ctx li')];let turno=0,corre=0;
const espera=ms=>new Promise(r=>setTimeout(r,reduce?0:ms));
const toks=t=>t.match(/<[^>]+>|[^<\s]+\s*|\s+/g)||[];
const pinta=(el,cls)=>{conv.appendChild(el);requestAnimationFrame(()=>el.classList.add(cls||'lp-on'));};
const abajo=()=>{};
async function habla(i){const id=++corre;conv.innerHTML='';ctx.forEach(li=>li.classList.remove('lp-ag-usa'));
  const sigue=()=>id===corre;
  for(const [q,t,herr] of C[i].m){
    if(q==='yo'){await espera(200);if(!sigue())return;const b=document.createElement('div');b.className='lp-ag-burb lp-ag-yo';b.innerHTML=t;pinta(b);abajo();continue;}
    // El agente piensa: puntitos.
    await espera(350);if(!sigue())return;
    const pt=document.createElement('div');pt.className='lp-ag-burb lp-ag-ia lp-ag-pts';pt.setAttribute('aria-label','Escribiendo');pt.innerHTML='<i></i><i></i><i></i>';pinta(pt);abajo();
    await espera(700);if(!sigue())return;pt.remove();
    // Revisa GradeHub, herramienta por herramienta, y se encienden los datos que usa.
    const pasos=(herr||'').split(' · ').filter(Boolean);
    const ul=document.createElement('ul');ul.className='lp-ag-pasos';ul.setAttribute('aria-label','Revisando GradeHub');pinta(ul);
    const ks=C[i].k;
    for(let p=0;p<pasos.length;p++){
      const li=document.createElement('li');li.innerHTML='<span class="lp-ag-giro" aria-hidden="true"></span>'+(p===0?'Revisando GradeHub: ':'')+pasos[p];ul.appendChild(li);requestAnimationFrame(()=>li.classList.add('lp-on'));abajo();
      ks.forEach((k,n)=>{if(n%pasos.length===p){const c=ctx.find(x=>x.dataset.k===k);if(c)c.classList.add('lp-ag-usa');}});
      await espera(520);if(!sigue())return;li.classList.add('lp-listo');}
    if(reduce)ks.forEach(k=>{const c=ctx.find(x=>x.dataset.k===k);if(c)c.classList.add('lp-ag-usa');});
    // La respuesta se escribe de a poco, con cursor.
    await espera(250);if(!sigue())return;
    const b=document.createElement('div');b.className='lp-ag-burb lp-ag-ia lp-ag-escribe';pinta(b);
    const tk=toks(t);
    if(reduce){b.innerHTML=t;b.classList.remove('lp-ag-escribe');abajo();continue;}
    for(let n=1;n<=tk.length;n++){
      if(tk[n-1][0]==='<')continue;
      b.innerHTML=tk.slice(0,n).join('')+'<span class="lp-ag-cur" aria-hidden="true"></span>';abajo();
      await espera(28+Math.random()*38);if(!sigue())return;}
    b.innerHTML=t;b.classList.remove('lp-ag-escribe');abajo();}}
document.querySelectorAll('[data-ag]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-ag]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));turno=+b.dataset.ag;habla(turno);}));
let ya=false;const go=()=>{if(!ya){ya=true;habla(0);}};
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){go();io.disconnect();}},{threshold:.3});io.observe(conv);}else go();
})();

/* Programa en PDF: panel que nace de la tarjeta y vuelve a ella (Lucas 13-12).
   Adentro, un escáner recorre el PDF, destaca cada parte y esa parte viaja a
   armar el ramo de a poco. */
(()=>{
const dlg=document.getElementById('lp-pdfdlg');if(!dlg||!dlg.showModal)return;
const reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const curva=()=>getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim()||'ease-out';
const filas=document.getElementById('lp-pdf-filas'),total=document.getElementById('lp-pdf-total'),suma=document.getElementById('lp-pdf-suma'),regla=document.getElementById('lp-pdf-regla');
const hoja=dlg.querySelector('.lp-pdf-hoja'),scan=dlg.querySelector('.lp-pdf-scan');
const F=[['Interrogación 1',20],['Interrogación 2',20],['Interrogación 3',20],['Controles',10],['Examen',30]];
let id=0;const espera=ms=>new Promise(r=>setTimeout(r,reduce?0:ms));
function fila(n,p){const f=document.createElement('div');f.className='lp-pdf-fila';f.innerHTML='<span>'+n+'</span><b>'+p+'%</b><i style="--p:'+p*2.5+'%"></i>';filas.appendChild(f);return f;}
function vuela(desde,hasta,txt){if(reduce)return Promise.resolve();
  const a=desde.getBoundingClientRect(),b=hasta.getBoundingClientRect(),c=document.createElement('span');
  c.className='lp-pdf-vuela';c.textContent=txt;dlg.appendChild(c);
  const anim=c.animate([{transform:'translate('+a.left+'px,'+a.top+'px)',opacity:1},{transform:'translate('+b.left+'px,'+b.top+'px)',opacity:.2}],{duration:520,easing:curva(),fill:'forwards'});
  return anim.finished.then(()=>c.remove(),()=>c.remove());}
async function anima(){const yo=++id;filas.innerHTML='';total.classList.remove('lp-on');regla.classList.remove('lp-on');suma.textContent='0';
  const ms=[...hoja.querySelectorAll('mark')];ms.forEach(m=>m.classList.remove('lp-on'));scan.classList.remove('lp-on');
  await espera(380);if(yo!==id)return;scan.classList.add('lp-on');let s=0;
  for(const m of ms){
    if(!reduce)scan.style.translate='0 '+(m.offsetTop-6)+'px';
    await espera(460);if(yo!==id)return;m.classList.add('lp-on');await espera(260);if(yo!==id)return;
    for(const k of m.dataset.f.split(',')){
      if(k==='r'){await vuela(m,regla,m.textContent);if(yo!==id)return;regla.classList.add('lp-on');if(dlg.scrollHeight>dlg.clientHeight)regla.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});continue;}
      const [n,p]=F[+k],f=fila(n,p);await vuela(m,f,n+' · '+p+'%');if(yo!==id)return;
      requestAnimationFrame(()=>f.classList.add('lp-on'));if(dlg.scrollHeight>dlg.clientHeight)total.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});s+=p;suma.textContent=s;total.classList.add('lp-on');await espera(140);if(yo!==id)return;}}
  if(!reduce)scan.style.translate='0 '+(hoja.clientHeight-8)+'px';await espera(400);if(yo!==id)return;scan.classList.remove('lp-on');total.classList.add('lp-listo');}
let previo=null,cerrando=false;
const tarjeta=()=>previo&&(previo.closest('.lp-tarj')||previo);
function desde(){const r=tarjeta().getBoundingClientRect(),d=dlg.getBoundingClientRect();
  return 'translate('+(r.left-d.left)+'px,'+(r.top-d.top)+'px) scale('+(r.width/d.width)+','+(r.height/d.height)+')';}
function abre(b){previo=b;total.classList.remove('lp-listo');dlg.showModal();dlg.classList.add('lp-crece');
  if(reduce){dlg.classList.remove('lp-crece');anima();return;}
  const an=dlg.animate([{transform:desde(),transformOrigin:'0 0',opacity:.4},{transform:'none',transformOrigin:'0 0',opacity:1}],{duration:440,easing:curva()});
  an.finished.then(()=>{dlg.classList.remove('lp-crece');anima();},()=>{});}
function cierra(){if(cerrando||!dlg.open)return;id++;
  if(reduce||!previo){dlg.close();return;}cerrando=true;dlg.classList.add('lp-crece');
  const an=dlg.animate([{transform:'none',transformOrigin:'0 0',opacity:1},{transform:desde(),transformOrigin:'0 0',opacity:0}],{duration:340,easing:curva(),fill:'forwards'});
  an.finished.then(()=>{dlg.close();an.cancel();dlg.classList.remove('lp-crece');cerrando=false;},()=>{cerrando=false;});}
document.querySelectorAll('[data-lp-pdf]').forEach(b=>b.addEventListener('click',()=>abre(b)));
dlg.querySelector('[data-lp-pdf-cierra]').addEventListener('click',cierra);
dlg.addEventListener('click',e=>{if(e.target===dlg)cierra();});
dlg.addEventListener('cancel',e=>{e.preventDefault();cierra();});
dlg.addEventListener('close',()=>{id++;if(previo)previo.focus();});
})();


/* Entrar: la luz del botón de la web (medirLaserAuth), con el color de la landing */
function armarLaser(btn){
  const w=btn.offsetWidth,h=btn.offsetHeight;if(!w)return;
  let svg=btn.querySelector('.lp-laser');
  if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','lp-laser');svg.setAttribute('aria-hidden','true');btn.appendChild(svg);}
  const r=Math.min(parseFloat(getComputedStyle(btn).borderTopLeftRadius)||0,h/2),a=w-2,b=h-2,ri=Math.max(r-1,0);
  const per=2*(a+b)-8*ri+2*Math.PI*ri,CAPAS=12;
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  while(svg.childElementCount<CAPAS)svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg','rect'));
  [...svg.children].forEach((rect,i)=>{const t=i/(CAPAS-1),largo=per*(.075-.065*t);
    [['x',1],['y',1],['width',a],['height',b],['rx',ri],['ry',ri]].forEach(([k,v])=>rect.setAttribute(k,v));
    Object.assign(rect.style,{stroke:'color-mix(in srgb,var(--lp-cta),#fff '+Math.round(25+75*t)+'%)',strokeWidth:(.5+2.3*t*t)+'px',opacity:(.1+.12*t).toFixed(3)});
    rect.style.setProperty('--laser-trazo',largo+'px');rect.style.setProperty('--laser-hueco',(per/2-largo)+'px');
    rect.style.setProperty('--laser-inicio',(largo/2)+'px');rect.style.setProperty('--laser-vuelta',(largo/2-per)+'px');});
}
if(!reduce&&window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches)
  lp.querySelectorAll('.lp-btn[data-lp-entrar]').forEach(b=>b.addEventListener('pointerenter',()=>armarLaser(b)));

/* Amigos: ventanas libres a la vez (horarios de ejemplo) */
const MOD=['8:20','9:40','11:00','12:20','14:50','16:10'],DIAS=['Lun','Mar','Mié','Jue','Vie'];
const YO=['0-0','0-1','0-2','1-1','1-2','1-4','2-0','2-1','3-1','3-2','4-0','4-4'];
const AMIGOS=[
  {n:'Sofi',c:'#7c5cff',ocup:['0-0','0-1','0-2','1-0','1-5','2-0','2-1','3-0','3-4','4-1','4-2'],comun:['0-0','0-1','2-0','2-1'],ramo:'Cálculo I',ahora:'En clase · Cálculo I'},
  {n:'Tomás',c:'#0d7a6b',ocup:['0-4','0-5','1-1','1-2','1-4','2-2','2-5','3-0','3-5','4-1','4-5','0-2'],comun:['1-1','1-2'],ramo:'Microeconomía',ahora:'Libre hasta las 14:50'},
  {n:'Cata',c:'#c2410c',ocup:['0-4','0-5','1-0','1-4','1-5','2-2','2-4','2-5','3-0','3-4','4-2','4-4'],comun:['1-4','4-4'],ramo:'Química',ahora:'Libre hasta las 16:10'}];
const FIN=['9:30','10:50','12:10','13:30','16:00','17:20'],DIAS_L=['Lunes','Martes','Miércoles','Jueves','Viernes'],turno=document.getElementById('lp-turno');
const grilla=document.getElementById('lp-grilla'),resumen=document.getElementById('lp-resumen'),ahora=document.getElementById('lp-ahora');
let elegido=0;
function semana(){
  if(!grilla)return;
  const a=AMIGOS[elegido],yo=new Set(YO),ot=new Set(a.ocup),com=new Set(a.comun);let libres=0;
  let h='<span></span>'+DIAS.map(d=>'<span>'+d+'</span>').join('');
  MOD.forEach((m,i)=>{h+='<span>'+(i===3?'':m)+'</span>';DIAS.forEach((_,d)=>{const k=d+'-'+i,c=['lp-celda'];
    if(yo.has(k))c.push('lp-yo');if(ot.has(k))c.push('lp-otro');if(com.has(k))c.push('lp-comun');
    if(i===3)c.push('lp-almuerzo');else if(!yo.has(k)&&!ot.has(k)){c.push('lp-libres');libres++;}
    h+='<div class="'+c.join(' ')+'"></div>';});});
  grilla.innerHTML=h;
  resumen.textContent='Con '+a.n+': '+libres+' bloques libres a la vez y '+a.ramo+' juntos.';
  /* Hacer turno, como en la app (matchTurno): un día sirve si llegan Y se van a
     la misma hora (primera y última clase). Perfecto si calza todos los días que van. */
  const tramo=(s,d)=>{const m=[...s].filter(k=>k[0]===String(d)).map(k=>+k.split('-')[1]).sort((x,y)=>x-y);return m.length?[m[0],m[m.length-1]]:null;};
  const dias=[],van=s=>DIAS.filter((_,d)=>tramo(s,d)).join();
  DIAS.forEach((_,d)=>{const p=tramo(yo,d),q=tramo(ot,d);if(p&&q&&p[0]===q[0]&&p[1]===q[1])dias.push([DIAS_L[d],MOD[p[0]],FIN[p[1]]]);});
  const perfecto=dias.length&&van(yo)===van(ot)&&dias.length===van(yo).split(',').length;
  const lista=n=>n.length<=1?n[0]:n.slice(0,-1).join(', ')+' y '+n[n.length-1];
  turno.innerHTML=dias.length?'<b>'+(perfecto?'Turno perfecto':'Turno el '+lista(dias.map(x=>x[0].toLowerCase())))+'</b><span>Llegan y se van a la misma hora: se pueden ir juntos.</span><ul>'+dias.map(x=>'<li><span>'+x[0]+'</span><span>Llegan '+x[1]+' · se van '+x[2]+'</span></li>').join('')+'</ul>'
    :'<b>Sin turno esta semana</b><span>Ningún día llegan y se van a la misma hora.</span>';
  turno.classList.toggle('lp-turno-no',!dias.length);
}
function listaAhora(){
  if(!ahora)return;
  ahora.innerHTML=AMIGOS.map(a=>'<div class="lp-glass"><i style="background:'+a.c+'"></i><b>'+a.n+'</b><span style="color:var(--lp-ink2)">'+a.ahora+'</span></div>').join('');
}
lp.querySelectorAll('[data-lp-amigo]').forEach(b=>b.addEventListener('click',()=>{
  elegido=+b.dataset.lpAmigo;lp.querySelectorAll('[data-lp-amigo]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));semana();
}));
semana();listaAhora();

/* Armar el horario: ramos y secciones de ejemplo, pero la búsqueda es de verdad.
   Prueba todas las combinaciones, bota las que topan y se queda con la mejor
   según lo que se pide; día-bloque, con los mismos bloques de MOD. */
const ARMA=[
  {n:'Cálculo II',s:'Cálculo',c:'#0d7a6b',sec:[['0-2','1-2','3-2'],['0-0','2-0','4-5'],['0-3','2-3','3-3']]},
  {n:'Física',s:'Física',c:'#6d4fd6',sec:[['1-3','3-3','4-1'],['0-2','1-2','3-2'],['0-4','1-4','3-4']]},
  {n:'Microeconomía',s:'Micro',c:'#b93c0a',sec:[['1-0','3-0'],['0-1','3-1'],['0-0','3-0']]},
  {n:'Programación',s:'Progra',c:'#1d5fc4',sec:[['0-1','2-1'],['0-4','3-4'],['0-0','3-0']]}];
const armaSem=document.getElementById('lp-arma-sem'),armaRes=document.getElementById('lp-arma-res'),armaRamos=document.getElementById('lp-arma-ramos');
const armaPide=new Set(['viernes']),armaLlena=ARMA.map(()=>-1);
function armarDemo(pide,llena){
  let mejor=null,calzan=0;
  const prueba=(i,sec,usados)=>{
    if(i<ARMA.length){ARMA[i].sec.forEach((b,j)=>{if(llena[i]!==j&&!b.some(k=>usados.includes(k)))prueba(i+1,sec.concat(j),usados.concat(b));});return;}
    calzan++;
    const dias=DIAS.map((_,d)=>usados.filter(k=>+k[0]===d).map(k=>+k[2]).sort((x,y)=>x-y)),con=dias.filter(m=>m.length);
    const r={sec,dias:con.length,ventanas:con.reduce((t,m)=>t+m[m.length-1]-m[0]+1-m.length,0),viernes:!dias[4].length,entra:Math.min(...con.map(m=>m[0]))};
    r.nota=r.dias*3+r.ventanas*(pide.has('ventanas')?9:1)+(pide.has('viernes')&&!r.viernes?100:0)+(pide.has('tarde')&&!r.entra?100:0);
    if(!mejor||r.nota<mejor.nota)mejor=r;
  };
  prueba(0,[],[]);
  return mejor&&Object.assign(mejor,{calzan});
}
function pintarArma(){
  const r=armarDemo(armaPide,armaLlena);if(!r)return;
  /* Los bloques son siempre los mismos y solo cambian de lugar: así se ven moverse. */
  armaSem.querySelectorAll('[data-b]').forEach(b=>{const [i,j]=b.dataset.b.split('-'),k=ARMA[i].sec[r.sec[i]][j];b.style.setProperty('--d',k[0]);b.style.setProperty('--m',k[2]);});
  ARMA.forEach((a,i)=>{const li=armaRamos.children[i],llena=armaLlena[i]>=0;
    li.querySelector('span').textContent='Sección '+(r.sec[i]+1)+(llena?' · se llenó la '+(armaLlena[i]+1):'');
    const b=li.querySelector('button');b.textContent=llena?'Deshacer':'Se llenó';b.setAttribute('aria-label',(llena?'Deshacer: ':'Se llenó la sección de ')+a.n);});
  const no=[];if(armaPide.has('viernes')&&!r.viernes)no.push('dejar libre el viernes');if(armaPide.has('tarde')&&!r.entra)no.push('evitar las 8:20');
  armaRes.innerHTML='<ul><li><b>'+r.dias+'</b> días con clases</li><li><b>'+r.ventanas+'</b> '+(r.ventanas===1?'ventana':'ventanas')+'</li><li><b>'+MOD[r.entra]+'</b> tu clase más temprana</li></ul><p>'+
    (no.length?'Con estas secciones no se puede '+no.join(' ni ')+'. Esto es lo más cerca.':'El mejor de '+r.calzan+' horarios que calzan.')+'</p>';
}
if(armaSem&&armaRes&&armaRamos){
  armaSem.innerHTML='<div class="lp-arma-dias">'+DIAS.map(d=>'<span>'+d+'</span>').join('')+'</div><div class="lp-arma-horas">'+MOD.map(m=>'<span>'+m+'</span>').join('')+'</div><div class="lp-arma-campo">'+
    ARMA.map((a,i)=>a.sec[0].map((_,j)=>'<div data-b="'+i+'-'+j+'" style="--c:'+a.c+';--i:'+i+'"><b>'+a.s+'</b></div>').join('')).join('')+'</div>';
  armaRamos.innerHTML=ARMA.map((a,i)=>'<li style="--c:'+a.c+'"><i></i><div><b>'+a.n+'</b><span></span></div><button type="button" data-lp-llena="'+i+'"></button></li>').join('');
  const mover=()=>{pintarArma();try{if(typeof track==='function')track('landing_horario');}catch(e){}};
  lp.querySelectorAll('[data-lp-pide]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.lpPide,si=!armaPide.has(k);armaPide[si?'add':'delete'](k);b.setAttribute('aria-pressed',String(si));mover();}));
  armaRamos.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.lpLlena;
    armaLlena[i]=armaLlena[i]>=0?-1:armarDemo(armaPide,armaLlena).sec[i];mover();}));
  pintarArma();
}

/* La letra chica de la boleta: crece hasta leerse. */
const recAbre=document.getElementById('lp-rec-abre');
if(recAbre)recAbre.addEventListener('click',()=>{const si=recAbre.getAttribute('aria-expanded')!=='true';
  recAbre.setAttribute('aria-expanded',String(si));recAbre.textContent=si?'Guardar la letra chica':'Leer la letra chica';
  document.getElementById('lp-rec-chica').classList.toggle('lp-lee',si);});

/* Tu U: al elegirla, la página toma su color */
const US={
  uc:{t:'la UC',m:'UC',a:['#2f6fe0','#FEC60D'],h:['Mallas de más de 90 carreras','Programas oficiales de tus ramos, con sus reglas','Sección en los ramos no coordinados, para sugerirte la de tu profe']},
  uch:{t:'la U. de Chile',m:'UCH',a:['#1f7ae0','#56e2e8'],h:['Todas las carreras de la FEN, con malla','Tu correo @ug.uchile.cl para entrar','Programas y ponderaciones de tu sección']},
  uai:{t:'la UAI',m:'UAI',a:['#8b93a3','#2dd4bf'],h:['Las 26 carreras, con su malla','Programas oficiales de tus ramos','Las reglas de nota de la UAI']},
  uandes:{t:'la U. de los Andes',m:'UANDES',a:['#ff3b5c','#a78bfa'],h:['Más de 30 carreras con malla','El redondeo de la nota final como lo pide su reglamento','Tus notas desde Canvas']},
  udd:{t:'la UDD',m:'UDD',a:['#1a7fd6','#2dd4bf'],h:['Más de 40 carreras con malla','Los bachilleratos de un año','Las siglas de los ramos de tu carrera']}};
const mono=document.getElementById('lp-mono'),hechos=document.getElementById('lp-hechos'),tuuTit=document.getElementById('lp-tuu-titulo');
/* Una sigla larga (UANDES, USACH) se achica para caber en el cuadro. */
function ponerMono(m){mono.textContent=m;mono.style.fontSize=m.length>3?'calc(clamp(28px,4vw,40px)*'+(3.2/m.length).toFixed(2)+')':'';}
lp.querySelectorAll('[data-lp-u]').forEach(b=>b.addEventListener('click',()=>{
  const u=US[b.dataset.lpU];if(!u)return;
  lp.querySelectorAll('[data-lp-u],[data-lp-uo]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));
  tuuTit.textContent='Hecho para '+u.t;
  ponerMono(u.m);mono.style.setProperty('--u',b.style.getPropertyValue('--u'));mono.style.setProperty('--u-t',b.style.getPropertyValue('--u-t'));
  mono.classList.remove('lp-pop');void mono.offsetWidth;mono.classList.add('lp-pop');
  hechos.innerHTML=u.h.map(x=>'<li>'+x+'</li>').join('');
  lp.style.setProperty('--lp-a1',u.a[0]);lp.style.setProperty('--lp-a2',u.a[1]);
  try{if(typeof track==='function')track('landing_u',{u:b.dataset.lpU});}catch(e){}
}));
/* ¿Otra U? Busca en la misma lista que el onboarding (TENANTS de data.js),
   sin las que están ocultas. Las 5 grandes ya están como botones. */
const uq=document.getElementById('lp-uq'),ures=document.getElementById('lp-ures');
const U_SIN_COLOR='#5b6475';
const GRANDES=new Set(['uc','fen','uai','uandes','udd']);
let listaU=null;
function unis(){if(listaU)return listaU;
  const T=typeof TENANTS!=='undefined'?TENANTS:null,src=window.__LP_US;listaU=[];
  if(T){for(const k in T){const t=T[k];if(!t||t.oculto||!t.nombreCompleto||GRANDES.has(k))continue;
      listaU.push({id:k,n:t.nombreCompleto,s:t.short,a:t.alias||[],m:t.mono||t.short,c:t.colores&&t.colores.fondo,ct:t.colores&&t.colores.texto,b:!!t.registroBasico,art:t.conArticulo});}}
  else if(src){for(const k in src)if(!GRANDES.has(k))listaU.push(Object.assign({id:k},src[k]));}
  listaU.forEach(u=>{u.q=sinTilde([u.n,u.s,u.m].concat(u.a||[]).join(' '));});return listaU;}
function elegirOtra(u,b){
  lp.querySelectorAll('[data-lp-u],[data-lp-uo]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));
  tuuTit.textContent='Hecho para '+(u.art||u.n);
  ponerMono(u.m);mono.style.setProperty('--u',u.c||U_SIN_COLOR);mono.style.setProperty('--u-t',u.c?(u.ct||'#fff'):'#fff');
  mono.classList.remove('lp-pop');void mono.offsetWidth;mono.classList.add('lp-pop');
  const h=u.b?['Tus promedios y la nota que necesitas para aprobar','Las ponderaciones de cada ramo, a tu manera','Las que comparten tus compañeros, para no partir de cero']
    :['Las mallas de sus carreras','Tus promedios y la nota que necesitas para aprobar','Las ponderaciones que comparten tus compañeros'];
  hechos.innerHTML=h.map(x=>'<li>'+x+'</li>').join('');
  /* Sin color propio vuelve al tinte de partida: si no, queda el de la U anterior. */
  if(u.c){lp.style.setProperty('--lp-a1',u.c);lp.style.setProperty('--lp-a2','#2dd4bf');}
  else{lp.style.removeProperty('--lp-a1');lp.style.removeProperty('--lp-a2');}
  try{if(typeof track==='function')track('landing_u',{u:u.id});}catch(e){}
}
if(uq&&ures){uq.addEventListener('input',()=>{const q=sinTilde(uq.value).trim();
  if(q.length<2){ures.innerHTML='';return;}
  const r=unis().filter(u=>u.q.includes(q)).sort((a,b)=>(a.q.indexOf(q)-b.q.indexOf(q))).slice(0,6);
  ures.innerHTML=r.length?r.map((u,i)=>'<button type="button" class="lp-u" data-lp-uo="'+i+'" aria-pressed="false" style="--u:'+(u.c||U_SIN_COLOR)+';--u-t:'+(u.c?(u.ct||'#fff'):'#fff')+'"><i>'+escH(u.m)+'</i>'+escH(u.n)+'</button>').join('')
    :'<p class="lp-uvacio">No la encontramos, pero igual puedes usar GradeHub y armar tus ramos.</p>';
  ures.querySelectorAll('[data-lp-uo]').forEach(b=>b.addEventListener('click',()=>elegirOtra(r[+b.dataset.lpUo],b)));});}

/* Wrapped: un sobre que se rasga y trae cinco láminas al azar del mazo;
   cada lámina sale común, holo o dorada. Al pasar por encima se levanta con
   brillo y al tocarla se da vuelta. «Abrir otro sobre» baraja de nuevo. */
const album=document.getElementById('lp-album'),sobre=document.getElementById('lp-sobre'),otro=document.getElementById('lp-otro'),cajaCromos=document.getElementById('lp-cromos');
const MAZO=[
 ['Ramo estrella','6,1','Cálculo I','Tu mejor promedio del semestre','#ff4d6d'],
 ['Remontada','+1,7','Microeconomía','De 3,8 en la I1 a 5,5 en el examen','#ffb020'],
 ['Notas anotadas','42','en 6 ramos','Ninguna se te pasó','#2dd4bf'],
 ['Partner de ventanas','9','bloques con Sofi','Mismo horario libre, cero coordinación','#a78bfa'],
 ['Promedio','5,4','semestre 2026-2','Ponderado por créditos','#38bdf8'],
 ['Mejor nota','7,0','Filosofía','El ensayo final','#facc15'],
 ['Racha','6','semanas seguidas','Anotando cada semana','#fb7185'],
 ['Ramo más parejo','5,5','Álgebra Lineal','Todas las notas entre 5,2 y 5,8','#34d399'],
 ['Créditos','50','aprobados','Vas al día con la malla','#60a5fa'],
 ['Hora favorita','23:40','para anotar','Búho certificado','#c084fc'],
 ['Amigos','7','en GradeHub','3 comparten ramos contigo','#f472b6'],
 ['Semana top','S9','promedio 6,3','Tu mejor semana del semestre','#22d3ee'],
 ['Exámenes','5','rendidos','Y sabías qué nota necesitabas','#f97316']];
const LEYENDA=['Semestre perfecto','7,0','en todos tus ramos','La lámina que casi nadie tiene','#ffe7a1'];
/* Común 55%, holo 28%, dorada 13%, prisma 3,5%, legendaria 0,5% (1 en 200). */
function rareza(){const r=Math.random();return r<.005?['lp-legend','Legendaria']:r<.04?['lp-prisma','Prisma']:r<.17?['lp-oro','Dorada']:r<.45?['lp-holo-c','Holo']:['','Común'];}
function barajar(){const m=MAZO.map((x,i)=>[x,i]);for(let i=m.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[m[i],m[j]]=[m[j],m[i]];}return m.slice(0,5);}
const avisoR=document.getElementById('lp-aviso-r');
function repartir(){
  let mejor='';
  cajaCromos.innerHTML=barajar().map(([c,n],k)=>{const[cl,ra]=rareza();
    if(cl==='lp-legend'){c=LEYENDA;mejor='lp-legend';}else if(cl==='lp-prisma'&&!mejor)mejor='lp-prisma';
    const num=cl==='lp-legend'?'00/'+MAZO.length:String(n+1).padStart(2,'0')+'/'+MAZO.length;
    return '<button type="button" class="lp-cromo '+cl+'" style="--p:'+k+';--i:'+k+';--c:'+c[4]+'" tabindex="-1" aria-pressed="false" aria-label="'+escH(c[0]+': '+c[1]+' '+c[2]+'. Lámina '+ra.toLowerCase()+'. Lámina '+(k+1)+' de 5')+'">'
     +'<span class="lp-giro2"><span class="lp-cara lp-frente"><span class="lp-cfondo" aria-hidden="true">'+escH(c[1])+'</span><span class="lp-cfila"><span>'+num+'</span><span class="lp-rareza">'+ra+'</span></span>'
     +'<span class="lp-cetq">'+escH(c[0])+'</span><b>'+escH(c[1])+'</b><span class="lp-cdato">'+escH(c[2])+'</span><span class="lp-cmarca"><span>GradeHub</span><span>2026-2</span></span><span class="lp-holo"></span></span>'
     +'<span class="lp-cara lp-rev"><span class="lp-cfondo" aria-hidden="true">'+escH(c[1])+'</span><span class="lp-cfila"><span>'+num+'</span><span class="lp-rareza">'+ra+'</span></span><span class="lp-cetq">'+escH(c[0])+'</span><span class="lp-rtxt">'+escH(c[3])+'</span><span class="lp-cmarca"><span>GradeHub</span><span>'+(cl==='lp-legend'?'1 en 200':'Ejemplo')+'</span></span></span></span></button>';}).join('');
  album.classList.toggle('lp-hay-legend',mejor==='lp-legend');album.classList.toggle('lp-hay-prisma',mejor==='lp-prisma');
  if(avisoR)avisoR.textContent=mejor==='lp-legend'?'¡Legendaria! Sale 1 de cada 200':mejor==='lp-prisma'?'¡Prisma! Sale 1 de cada 30':'';
  orden=[...cajaCromos.children];actualizarMazo();
  orden.forEach(c=>{
    /* Con el mouse: al pasar se muestra entera; al hacer clic se da vuelta.
       Al tacto: el primer toque la muestra y el segundo la da vuelta. */
    c.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')mostrarCromo(c);});
    c.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){c.classList.remove('lp-ver');c.style.removeProperty('--rx2');}});
    c.addEventListener('click',()=>{if(arrastre)return;
      if(!c.classList.contains('lp-ver')&&c!==orden[0]){mostrarCromo(c);return;}
      c.setAttribute('aria-pressed',String(c.getAttribute('aria-pressed')!=='true'));});
    c.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;
      c.style.setProperty('--hx',(x*100).toFixed(0)+'%');c.style.setProperty('--ha',(x*240).toFixed(0)+'deg');if(!reduce)c.style.setProperty('--rx2',((x-.5)*6).toFixed(1)+'deg');});
  });
}
function mostrarCromo(c){orden.forEach(o=>{if(o!==c)o.classList.remove('lp-ver');});c.classList.add('lp-ver');}
/* El mazo: la de arriba se pasa al fondo con un toque, deslizando o con las
   flechas (con la lámina de arriba enfocada). */
let orden=[],arrastre=false;
function actualizarMazo(){
  orden.forEach((c,i)=>{c.style.setProperty('--p',Math.min(i,4));if(i===0)c.dataset.top='';else delete c.dataset.top;c.tabIndex=i===0?0:-1;c.classList.remove('lp-ver');c.setAttribute('aria-hidden',String(i!==0));});
}
function pasar(dir){
  if(!orden.length)return;
  const top=orden[0];top.setAttribute('aria-pressed','false');
  if(dir<0){top.style.setProperty('--dir',-1);top.classList.add('lp-sale');
    setTimeout(()=>{top.classList.remove('lp-sale');orden.push(orden.shift());actualizarMazo();},reduce?0:300);}
  else{const ult=orden.pop();orden.unshift(ult);ult.style.setProperty('--dir',1);ult.classList.add('lp-sale');actualizarMazo();
    requestAnimationFrame(()=>requestAnimationFrame(()=>ult.classList.remove('lp-sale')));}
}
{
  album.addEventListener('keydown',e=>{if(!album.classList.contains('lp-abierto'))return;
    if(e.key==='ArrowLeft'){e.preventDefault();pasar(1);}else if(e.key==='ArrowRight'){e.preventDefault();pasar(-1);}});
  let x0=null;
  cajaCromos.addEventListener('pointerdown',e=>{x0=e.clientX;arrastre=false;});
  cajaCromos.addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40){arrastre=true;pasar(dx<0?-1:1);setTimeout(()=>{arrastre=false;},0);}});
}
/* Sobres: cada vez sale una edición distinta */
const EDICIONES=[['','Edición Plata'],['lp-sb-oro','Edición Oro'],['lp-sb-noche','Edición Noche'],['lp-sb-holo','Edición Holo'],['lp-sb-turq','Edición Turquesa'],['lp-sb-neon','Edición Neón']];
let edicion=-1;
function nuevoSobre(){let n;do{n=Math.floor(Math.random()*EDICIONES.length);}while(n===edicion&&EDICIONES.length>1);edicion=n;
  EDICIONES.forEach(e=>{if(e[0])sobre.classList.remove(e[0]);});if(EDICIONES[n][0])sobre.classList.add(EDICIONES[n][0]);
  const ed=sobre.querySelector('.lp-ed');if(ed)ed.textContent=EDICIONES[n][1]+' · 2026-2';
  sobre.setAttribute('aria-label','Rasgar el sobre de ejemplo, '+EDICIONES[n][1]+': trae 5 láminas al azar');}
function abrir(si){
  if(si){repartir();void cajaCromos.offsetWidth;}else{album.classList.remove('lp-cortado','lp-abriendo');sobre.style.setProperty('--corte',0);}
  album.classList.toggle('lp-abierto',si);album.classList.remove('lp-listo');
  cajaCromos.setAttribute('aria-hidden',String(!si));
  if(!si)otro.hidden=true;
  if(si){setTimeout(()=>{album.classList.add('lp-listo');otro.hidden=false;},reduce?0:1500);try{if(typeof track==='function')track('landing_wrapped');}catch(e){}}
  else{nuevoSobre();sobre.focus({preventScroll:true});album.classList.remove('lp-hay-legend','lp-hay-prisma');if(avisoR)avisoR.textContent='';orden=[];setTimeout(()=>{if(!album.classList.contains('lp-abierto'))cajaCromos.innerHTML='';},reduce?0:700);}
}
if(album){
  nuevoSobre();
  /* Rasgar de verdad: se arrastra por la tira y el corte sigue al dedo; si
     pasa de la mitad, termina solo. Un clic (o Enter) rasga en automático.
     Después el pedazo cae, la boca del sobre se abre y las láminas salen
     desde dentro mientras el sobre baja. */
  let corte=0,arrastrando=false,movio=false,xIni=0,abriendo=false;
  const ponerCorte=v=>{corte=Math.max(0,Math.min(1,v));sobre.style.setProperty('--corte',corte.toFixed(3));};
  function animarCorte(hasta,dur,fin){const de=corte,t0=performance.now();const paso=now=>{const k=Math.min(1,(now-t0)/dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;ponerCorte(de+(hasta-de)*e);if(k<1)requestAnimationFrame(paso);else if(fin)fin();};requestAnimationFrame(paso);}
  function completar(){if(abriendo)return;abriendo=true;
    if(reduce){abriendo=false;abrir(true);return;}
    album.classList.add('lp-cortado');
    setTimeout(()=>album.classList.add('lp-abriendo'),180);
    setTimeout(()=>{abriendo=false;abrir(true);},520);}
  sobre.addEventListener('pointerdown',e=>{if(album.classList.contains('lp-abierto')||abriendo)return;const r=sobre.getBoundingClientRect();
    if(e.clientY-r.top>r.height*.32)return;arrastrando=true;movio=false;xIni=e.clientX;try{sobre.setPointerCapture(e.pointerId);}catch(_){}});
  sobre.addEventListener('pointermove',e=>{if(!arrastrando)return;const r=sobre.getBoundingClientRect();if(Math.abs(e.clientX-xIni)>6)movio=true;
    if(movio)ponerCorte((e.clientX-r.left)/r.width);if(corte>.92){arrastrando=false;animarCorte(1,120,completar);}});
  const soltar=()=>{if(!arrastrando)return;arrastrando=false;if(!movio)return;if(corte>.5)animarCorte(1,200,completar);else animarCorte(0,260);};
  sobre.addEventListener('pointerup',soltar);sobre.addEventListener('pointercancel',soltar);
  sobre.addEventListener('click',()=>{if(movio){movio=false;return;}if(abriendo||album.classList.contains('lp-abierto'))return;
    if(reduce){completar();return;}animarCorte(1,520,completar);});
  /* Abrir otro sobre: las láminas se arrugan una a una y caen al basurero;
     después una mano baja con el sobre nuevo, lo deja y se va. */
  const tacho=document.getElementById('lp-tacho'),mano=document.getElementById('lp-mano'),pulgar=document.getElementById('lp-pulgar');
    const anim=(el,k,o)=>el.animate(k,Object.assign({fill:'forwards',easing:'cubic-bezier(.2,.8,.2,1)'},o));
  const esperar=ms=>new Promise(r=>setTimeout(r,ms));
  /* Arrugar como papel: la lámina se corta en triángulos (malla de 3×4 con
     los vértices de adentro corridos al azar). Cada triángulo se dobla en 3D
     sobre su propio eje y se junta hacia el centro, con luz distinta según el
     ángulo, así se ven las caras y los pliegues del papel apretándose. */
  function arrugar(c,d,DUR,g){
    const giro=c.querySelector('.lp-giro2');if(!giro)return;
    const C=3+(Math.random()<.5?1:0),F=4+(Math.random()<.5?1:0),J=14+Math.random()*14,V=[];
    for(let y=0;y<=F;y++){V[y]=[];for(let x=0;x<=C;x++){const borde=x===0||y===0||x===C||y===F;
      V[y][x]=[x/C*100+(borde?0:(Math.random()-.5)*J),y/F*100+(borde?0:(Math.random()-.5)*J*.8)];}}
    const tris=[];
    for(let y=0;y<F;y++)for(let x=0;x<C;x++){const a=V[y][x],b=V[y][x+1],e=V[y+1][x],f=V[y+1][x+1];
      if((x+y)%2){tris.push([a,b,f],[a,f,e]);}else{tris.push([a,b,e],[b,f,e]);}}
    const hojas=tris.map(t=>{
      const h=document.createElement('span');h.className='lp-hoja';
      h.style.clipPath='polygon('+t.map(p=>p[0].toFixed(1)+'% '+p[1].toFixed(1)+'%').join(',')+')';
      const px=(t[0][0]+t[1][0]+t[2][0])/3,py=(t[0][1]+t[1][1]+t[2][1])/3;h.style.transformOrigin=px+'% '+py+'%';
      h.appendChild(giro.cloneNode(true));c.appendChild(h);
      const dx=(50-px)/100*c.offsetWidth,dy=(50-py)/100*c.offsetHeight;
      const ang=Math.random()*Math.PI,ax=Math.cos(ang).toFixed(2),ay=Math.sin(ang).toFixed(2),A=(35+Math.random()*80)*(Math.random()<.5?-1:1),junta=.6+Math.random()*.18;
      const l1=(.85+Math.random()*.3).toFixed(2),l2=(.72+Math.random()*.5).toFixed(2);
      const z=((Math.random()-.5)*40).toFixed(0);
      anim(h,[
        {transform:'none',filter:'brightness(1)'},
        {transform:'translate3d('+(dx*.25)+'px,'+(dy*.25)+'px,'+z+'px) rotate3d('+ax+','+ay+',0,'+(A*.35)+'deg)',filter:'brightness('+l1+')',offset:.35},
        {transform:'translate3d('+(dx*.6)+'px,'+(dy*.6)+'px,'+z+'px) rotate3d('+ax+','+ay+',0,'+(A*.75)+'deg) scale(.88)',filter:'brightness('+l2+')',offset:.7},
        {transform:'translate3d('+(dx*junta)+'px,'+(dy*junta)+'px,'+z+'px) rotate3d('+ax+','+ay+',0,'+A+'deg) scale(.8)',filter:'brightness('+l2+')'}],
        {duration:DUR,delay:d,easing:'ease-in'});
      return h;});
    /* la lámina original se esconde justo cuando empiezan a doblarse */
    anim(giro,[{opacity:1},{opacity:0}],{duration:1,delay:d});
  }
  async function botar(){
    const cartas=orden.slice().reverse(),ar=album.getBoundingClientRect();
    tacho.classList.remove('lp-con');
    anim(tacho,[{opacity:0,transform:'translateY(40px) scale(.85)'},{opacity:1,transform:'none'}],{duration:340});
    await esperar(220);
    const tr=tacho.getBoundingClientRect(),bx=tr.left+tr.width*.5,by=tr.top+tr.height*.12;
    const vuelos=cartas.map((c,n)=>{
      const r=c.getBoundingClientRect(),M=getComputedStyle(c).transform,m=M==='none'?'':M;
      const cx=r.left+r.width/2,cy=r.top+r.height/2,g=Math.random()<.5?-1:1;
      /* La misma lámina arrugada (con su diseño) es la que vuela: cada una
         con su forma, porque los dobleces salen al azar. */
      const T=(x,y,sx,sy,k,a)=>'translate('+x+'px,'+y+'px) '+m+' rotate('+a+'deg) skewX('+k+'deg) scale('+sx+','+sy+')';
      const d=n*170,DUR=640,VUELO=820,TOT=DUR+VUELO,f=DUR/TOT;
      const dx=bx-cx,dy=by-cy,alto=Math.min(dy,0)-140,q=.6+Math.random()*.12;
      arrugar(c,d,DUR,g);
      return anim(c,[
        {transform:T(0,0,1,1,0,0),offset:0},
        {transform:T(0,0,.9,.86,3*g,5*g),offset:f*.3},
        {transform:T(0,0,.72,.68,-4*g,-4*g),offset:f*.6},
        {transform:T(0,-6,q,q*.95,0,12*g),offset:f},
        {transform:T(dx*.5,alto,q*.92,q*.88,0,12*g+200*g),offset:f+(1-f)*.5},
        {transform:T(dx,dy-6,q*.78,q*.74,0,12*g+380*g),opacity:1,offset:f+(1-f)*.92},
        {transform:T(dx,dy+16,q*.7,q*.66,0,12*g+400*g),opacity:0,offset:1}],
        {duration:TOT,delay:d,easing:'linear'}).finished.then(()=>{tacho.classList.add('lp-con');
          return anim(tacho,[{transform:'none'},{transform:'translateY(3px) scale(1.05,.94)'},{transform:'none'}],{duration:240,fill:'none'}).finished;});});
    await Promise.all(vuelos);
    await esperar(380);
    anim(tacho,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(30px) scale(.88)'}],{duration:340});
  }
  /* La mano agarra el sobre por arriba con el pulgar adelante y el resto de
     los dedos por detrás (dos capas: atrás del sobre y el pulgar encima). */
  async function traer(){
    const sw=sobre.offsetWidth,sh=sobre.offsetHeight,mw=sw*.9,mh=mw*1.5,manos=[mano,pulgar];
    manos.forEach(x=>Object.assign(x.style,{width:mw+'px',left:(sobre.offsetLeft+sw/2-mw*.53)+'px',top:(sobre.offsetTop-mh*(258/300))+'px'}));
    const alto=-(sobre.offsetTop+sh+mh);
    const baja=[{transform:'translateY('+alto+'px) rotate(-6deg)'},{transform:'translateY(12px) rotate(1deg)',offset:.8},{transform:'none'}];
    anim(sobre,baja,{duration:900,fill:'none',easing:'cubic-bezier(.2,.7,.25,1)'});sobre.style.opacity='';
    await Promise.all(manos.map(x=>anim(x,baja.map(k=>Object.assign({opacity:1},k)),{duration:900,easing:'cubic-bezier(.2,.7,.25,1)'}).finished));
    await esperar(140);
    /* suelta: el pulgar se abre un poco y la mano sube */
    anim(sobre,[{scale:'1'},{scale:'.985'},{scale:'1'}],{duration:240,fill:'none'});
    const sube=[{opacity:1,transform:'none'},{opacity:1,transform:'translateY(-16px) rotate(-2deg)',offset:.25},{opacity:0,transform:'translateY('+alto+'px) rotate(-8deg)'}];
    anim(pulgar,[{opacity:1,transform:'none'},{opacity:1,transform:'translate(-10px,-10px) rotate(-6deg)',offset:.25},{opacity:0,transform:'translateY('+alto+'px) rotate(-10deg)'}],{duration:640,easing:'cubic-bezier(.5,0,.75,0)'});
    await anim(mano,sube,{duration:640,easing:'cubic-bezier(.5,0,.75,0)'}).finished;
  }
  /* Versión 3D (WebGL): se descarga sola cuando el Wrapped se acerca, nunca
     al abrir la página. Si no hay WebGL o falla, queda la versión de arriba. */
  let e3=null;
  const cargar3d=()=>{if(e3||reduce)return e3;
    const ok=(()=>{try{return !!document.createElement('canvas').getContext('webgl2');}catch(e){return false;}})();
    e3=ok?import('./landing-3d.js').then(m=>m.crear({album,sobre})).catch(()=>null):Promise.resolve(null);return e3;};
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){io.disconnect();cargar3d();}},{rootMargin:'600px 0px'});io.observe(album);}
  otro.addEventListener('click',async()=>{if(reduce||!orden.length){abrir(false);return;}
    otro.disabled=true;otro.hidden=true;
    const g=await Promise.race([cargar3d()||Promise.resolve(null),esperar(1500).then(()=>null)]);
    if(g){try{await g.botar(orden.slice().reverse());}catch(e){}
      sobre.style.opacity='0';abrir(false);ponerCorte(0);
      try{await g.traer();}catch(e){sobre.style.opacity='';}}
    else if(tacho&&mano&&pulgar){try{await botar();}catch(e){}
      sobre.style.opacity='0';abrir(false);ponerCorte(0);
      try{await traer();}catch(e){}}
    else abrir(false);
    otro.disabled=false;});
  sobre.addEventListener('pointermove',e=>{const r=sobre.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    sobre.style.setProperty('--sx',(x*100).toFixed(0)+'%');sobre.style.setProperty('--sy',(y*100).toFixed(0)+'%');
    if(e.pointerType==='mouse'&&!reduce){sobre.style.setProperty('--sry',((x-.5)*26).toFixed(1)+'deg');sobre.style.setProperty('--srx',((.5-y)*18).toFixed(1)+'deg');}});
  sobre.addEventListener('pointerleave',()=>{sobre.style.removeProperty('--srx');sobre.style.removeProperty('--sry');});
}

/* Estadísticas: el gráfico de «Tu promedio en el tiempo» cambia entre
   semana, mes y semestre, como en la app (escala fija de 4,0 a 7,0). */
const SERIES={semestre:{d:'Agosto',v:[5.8,6.1,5.65,5.75,5.85,5.85,5.15,5.3,5.6,5.68,5.38,5.35,5.4]},
  mes:{d:'Noviembre',v:[5.6,5.68,5.5,5.38,5.35,5.4]},semana:{d:'Lunes',v:[5.35,5.36,5.35,5.4]}};
const graf=document.getElementById('lp-sgraf');
function graficoProm(per){
  if(!graf)return;/* Sin piso de 320: en celular el piso achicaba el gráfico y sus cifras quedaban de 6 px. */
  const W=Math.max(180,Math.round((graf.clientWidth||320)*150/210));graf.setAttribute('viewBox','0 0 '+W+' 150');graf.querySelector('.lp-sref').setAttribute('x2',W);
  const v=SERIES[per].v,x0=34,x1=W-6,y=n=>130-(n-4)/3*120;
  const pts=v.map((n,i)=>[x0+(x1-x0)*i/(v.length-1),y(n)]);
  const ps=pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const l=document.getElementById('lp-slinea');l.setAttribute('points',ps);
  document.getElementById('lp-sarea-p').setAttribute('d','M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'L'+x1+' 130L'+x0+' 130Z');
  const u=pts[pts.length-1],c=document.getElementById('lp-spunto');c.setAttribute('cx',u[0].toFixed(1));c.setAttribute('cy',u[1].toFixed(1));
  document.getElementById('lp-sdesde').textContent=SERIES[per].d;
  const fmt=n=>n.toFixed(1).replace('.',',');
  graf.setAttribute('aria-label','Tu promedio '+(per==='semestre'?'en el semestre':per==='mes'?'este mes':'esta semana')+': partió en '+fmt(v[0])+', el más alto fue '+fmt(Math.max(...v))+' y hoy va en '+fmt(v[v.length-1]));
  if(!reduce){l.style.transition='none';l.style.strokeDashoffset='1';void l.getBoundingClientRect();l.style.transition='';l.style.strokeDashoffset='';}
}
let perAct='semestre';graficoProm(perAct);let anchoG=graf?graf.clientWidth:0;addEventListener('resize',()=>{if(graf&&Math.abs(graf.clientWidth-anchoG)>8){anchoG=graf.clientWidth;graficoProm(perAct);}});
lp.querySelectorAll('[data-lp-per]').forEach(b=>b.addEventListener('click',()=>{
  lp.querySelectorAll('[data-lp-per]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));perAct=b.dataset.lpPer;graficoProm(perAct);}));

/* Brillo que sigue al mouse; en el celular se enciende la tarjeta del centro */
lp.querySelectorAll('.lp-tarj').forEach(t=>{
  t.addEventListener('pointermove',e=>{const r=t.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;t.style.setProperty('--mx',x+'px');t.style.setProperty('--my',y+'px');
    if(e.pointerType==='mouse'&&!reduce){t.style.setProperty('--ry',((x/r.width-.5)*8).toFixed(2)+'deg');t.style.setProperty('--rx',((.5-y/r.height)*8).toFixed(2)+'deg');}});
  t.addEventListener('pointerleave',()=>{t.style.removeProperty('--rx');t.style.removeProperty('--ry');});
});
/* La aurora se corre un poco hacia el mouse */
if(!reduce&&window.matchMedia&&matchMedia('(hover: hover)').matches){
  let pend=false,ux=0,uy=0;
  lp.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;ux=e.clientX/innerWidth-.5;uy=e.clientY/innerHeight-.5;
    if(!pend){pend=true;requestAnimationFrame(()=>{pend=false;lp.style.setProperty('--lp-px',(ux*-4).toFixed(2)+'vmax');lp.style.setProperty('--lp-py',(uy*-4).toFixed(2)+'vmax');lp.style.setProperty('--lp-fx',(ux*2).toFixed(3));lp.style.setProperty('--lp-fy',(uy*2).toFixed(3));});}});
}
/* En el celular las formas giran con el scroll y, si el teléfono lo da sin
   pedir permiso, con la inclinación */
if(!reduce){
  let pendS=false;
  lp.addEventListener('scroll',()=>{if(!pendS){pendS=true;requestAnimationFrame(()=>{pendS=false;lp.style.setProperty('--lp-fs',Math.min(1.5,lp.scrollTop/900).toFixed(3));});}},{passive:true});
  if(window.matchMedia&&matchMedia('(hover: none)').matches&&'DeviceOrientationEvent' in window&&typeof DeviceOrientationEvent.requestPermission!=='function'){
    window.addEventListener('deviceorientation',e=>{if(e.gamma==null)return;lp.style.setProperty('--lp-fx',Math.max(-1,Math.min(1,e.gamma/30)).toFixed(3));lp.style.setProperty('--lp-fy',Math.max(-1,Math.min(1,(e.beta-45)/30)).toFixed(3));
      if(sobre){sobre.style.setProperty('--sx',(50+Math.max(-45,Math.min(45,e.gamma))).toFixed(0)+'%');sobre.style.setProperty('--sy',(30+Math.max(-25,Math.min(25,e.beta-45))).toFixed(0)+'%');}},{passive:true});
  }
}
if('IntersectionObserver' in window){
  const ioSube=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('lp-vis');ioSube.unobserve(e.target);}}),{threshold:.12});
  lp.querySelectorAll('.lp-sube').forEach(s=>ioSube.observe(s));
  /* Piezas: entran de a una al verse, con sus cifras subiendo desde cero */
  const PIEZAS='.lp-scel,.lp-caja,.lp-arma,.lp-tarj,.lp-semana,.lp-uficha,.lp-barras,.lp-muro,.lp-buscador,.lp-envivo .lp-glass';
  const cuenta=el=>{const t=el.textContent.trim(),m=t.match(/^([+\-−]?\$?)(\d+)(?:,(\d+))?(.*)$/);if(!m)return;
    const dec=(m[3]||'').length,fin=parseFloat(m[2]+'.'+(m[3]||'0')),t0=performance.now(),dur=1100;
    const paso=now=>{const k=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=m[1]+(fin*e).toFixed(dec).replace('.',',')+m[4];if(k<1)requestAnimationFrame(paso);else el.textContent=t;};requestAnimationFrame(paso);};
  const ioPieza=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const p=e.target;p.classList.add('lp-ve');ioPieza.unobserve(p);
    if(!reduce)p.querySelectorAll('.lp-sgrande,.lp-speso b,.lp-smed b,.lp-scomp em,.lp-smv em,.lp-shbar b,.lp-sppa b').forEach(cuenta);}),{threshold:.35});
  const grupos=new Map();
  lp.querySelectorAll(PIEZAS).forEach(p=>{if(!p.closest('.lp-hero')){p.classList.add('lp-pieza');const g=p.parentElement;const n=grupos.get(g)||0;p.style.setProperty('--k',Math.min(n,5));grupos.set(g,n+1);}ioPieza.observe(p);});
  lp.querySelectorAll('.lp-celda').forEach((c,i)=>c.style.setProperty('--k',i));
  if(window.matchMedia&&matchMedia('(hover: none)').matches){
    const ioCentro=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('lp-on',e.isIntersecting)),{rootMargin:'-42% 0px -42% 0px'});
    lp.querySelectorAll('.lp-tarj').forEach(t=>ioCentro.observe(t));
  }
}else{lp.querySelectorAll('.lp-sube').forEach(s=>s.classList.add('lp-vis'));lp.querySelectorAll('.lp-scel,.lp-caja,.lp-arma,.lp-barras,.lp-semana').forEach(p=>p.classList.add('lp-ve'));}
try{if(typeof track==='function')track('landing_vista');else window.addEventListener('load',()=>{if(typeof track==='function')track('landing_vista');});}catch(e){}
/* Prueba A/B «landing-titulo» (Lucas, 19-12-2026). Solo corre si el script de
   <head> la encendió (pruebaTitulo) y puso html.lp-decidiendo: el título queda
   oculto hasta que llega su variante, a lo más 1,2 s desde que se abrió la
   página. Si no alcanza, queda el de siempre y esa visita no cuenta. */
if(raiz.classList.contains('lp-decidiendo')){
  const titulo=document.getElementById('lp-titulo');
  const mostrar=()=>raiz.classList.remove('lp-decidiendo');
  const decidir=()=>{
    const queda=1150-((window.performance&&performance.now())||0);
    if(queda<=0||typeof esperarVarianteExperimento!=='function'){mostrar();return;}
    esperarVarianteExperimento('landing-titulo',queda).then(v=>{
      if(v==='decima'&&titulo&&titulo.dataset.lpB&&raiz.classList.contains('lp-decidiendo'))titulo.textContent=titulo.dataset.lpB;
      mostrar();
    });
  };
  if(typeof esperarVarianteExperimento==='function')decidir();else window.addEventListener('DOMContentLoaded',decidir,{once:true});
}
}
})();
