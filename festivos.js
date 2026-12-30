// Temas festivos: el admin prende uno en Administración → Usuarios y lo ven
// todos (supabase/temas_festivos.sql). No guarda nada en gradehub_v1: S.acento
// y S.fondo de cada usuario quedan intactos y vuelven solos al apagarlo.
// Navidad (Lucas, 13-12-2026) no cambia la paleta: una guirnalda bajo la barra
// y frases propias. Se apaga sola fuera del 1-dic al 6-ene aunque quede prendida.
// Año Nuevo (Lucas, 30-12-2026) tampoco: chispas en la barra, gorro de cotillón
// y fuegos artificiales al tocar Inicio. Se ve del 30-dic al 3-ene.
let temaFestivo=null;
// Copia de solo lectura para muestras: no activa el tema ni altera su paleta.
let paletaTemaFestivo=()=>null;
// Del 1 de diciembre al 6 de enero, en la hora del teléfono.
function esTemporadaNavidad(fecha=new Date()){
  const m=fecha.getMonth(),d=fecha.getDate();
  return m===11||(m===0&&d<=6);
}
// Del 30 de diciembre al 3 de enero: el 4 parte la toma de ramos UC.
function esTemporadaAnoNuevo(fecha=new Date()){
  const m=fecha.getMonth(),d=fecha.getDate();
  return (m===11&&d>=30)||(m===0&&d<=3);
}
const hayAnoNuevo=()=>temaFestivo==='ano_nuevo'&&esTemporadaAnoNuevo();
{
  const _applyTheme=applyTheme,_fraseInicio=fraseInicio,_renderHome=renderHome;
  const PALETA={
    claro:{primary:'#6b21a8',primaryFg:'#ffffff',primaryLight:'#f3e8ff',accent:'#fb923c',secondary:'#c2410c',
      bg:'#fbf7ff',bg2:'#fbf7ff',card:'#ffffff',border:'#e9dcf5',border2:'#bfa8d8',muted:'#f3ebfb',fg:'#1d1029',fg2:'#57466a',fg3:'#6e5c82'},
    oscuro:{primary:'#fb923c',primaryFg:'#1a0b2e',primaryLight:'#2a1640',accent:'#fb923c',secondary:'#c4b5fd',
      bg:'#120a1c',bg2:'#120a1c',card:'#1c1129',border:'#33224a',border2:'#5b4478',muted:'#241733',fg:'#f5f0fa',fg2:'#c4b6d4',fg3:'#9d8cb2'},
  };
  paletaTemaFestivo=(tema,oscuro=false)=>tema==='halloween'?{...PALETA[oscuro?'oscuro':'claro']}:null;
  applyTheme=function(){
    _applyTheme();
    const navidad=temaFestivo==='navidad'&&esTemporadaNavidad(),dark=prefersDark();
    document.documentElement.classList.toggle('navidad',navidad);
    document.documentElement.classList.toggle('navidad-oscuro',navidad&&dark);
    const anoNuevo=hayAnoNuevo();
    document.documentElement.classList.toggle('ano-nuevo',anoNuevo);
    document.documentElement.classList.toggle('ano-nuevo-oscuro',anoNuevo&&dark);
    prepararFuegos(anoNuevo);
    const halloween=temaFestivo==='halloween';
    document.documentElement.classList.toggle('halloween',halloween);
    document.documentElement.classList.toggle('halloween-oscuro',halloween&&dark);
    if(!halloween)return;
    const p=PALETA[dark?'oscuro':'claro'];
    const r=document.documentElement.style;
    r.setProperty('--primary',p.primary);
    r.setProperty('--primary-fg',p.primaryFg);
    r.setProperty('--primary-light',p.primaryLight);
    r.setProperty('--accent',p.accent);
    r.setProperty('--secondary',p.secondary);
    SURFACE_KEYS.forEach(k=>r.setProperty('--'+k,p[k]));
    const sel='meta[name="theme-color"]';
    const metas=typeof document.querySelectorAll==='function'?document.querySelectorAll(sel):[document.querySelector(sel)];
    metas.forEach(m=>{if(m)m.setAttribute('content',p.bg);});
  };
  const FRASES=[
    'Las notas salen de la tumba',
    'Algo se mueve en tu promedio',
    'Nadie escapa de las pruebas',
    'Esta noche, el examen te mira',
    'Cuidado con lo que acecha',
    'El semestre no perdona',
    'Hay algo rojo en tu promedio, y no es sangre',
    'Tus notas están de miedo',
    'Que la prueba pase susto',
  ];
  const FRASES_NAVIDAD=[
    'Feliz Navidad',
    'Que la última nota sea regalo',
    'Ya huele a pan de pascua',
    'Que el Viejito Pascuero te traiga un 7',
    'Semestre cerrado, Navidad tranquila',
    'Ya casi, después vacaciones',
    'Que el examen sea tu regalo',
  ];
  const FRASES_ANO_NUEVO=[
    'Año nuevo, promedio nuevo',
    'Doce uvas y un 7',
    'Lentejas hoy, buenas notas mañana',
    'Saca la maleta a dar la vuelta',
  ];
  // El 31 y el 1 saluda igual aunque Inicio diga «Entre semestres».
  const esLaNoche=f=>(f.getMonth()===11&&f.getDate()===31)||(f.getMonth()===0&&f.getDate()===1);
  const felizAno=f=>'Feliz '+(f.getFullYear()+(f.getMonth()===11?1:0));
  renderHome=function(...a){
    const r=_renderHome(...a);
    if(hayAnoNuevo()){
      const hoy=new Date(),saludo=document.getElementById('home-greeting'),texto=saludo&&saludo.firstChild;
      if(texto&&texto.nodeType===3&&esLaNoche(hoy))texto.data=felizAno(hoy)+(texto.nextSibling?', ':'');
      saludarConFuegos();
    }
    return r;
  };
  fraseInicio=function(fecha=new Date()){
    if(temaFestivo==='ano_nuevo'&&esTemporadaAnoNuevo(fecha)&&esLaNoche(fecha))return felizAno(fecha);
    const lista=temaFestivo==='ano_nuevo'&&esTemporadaAnoNuevo(fecha)?FRASES_ANO_NUEVO:temaFestivo==='halloween'?FRASES:temaFestivo==='navidad'&&esTemporadaNavidad(fecha)?FRASES_NAVIDAD:null;
    if(!lista)return _fraseInicio(fecha);
    if(lista===FRASES_NAVIDAD&&fecha.getMonth()===11&&(fecha.getDate()===24||fecha.getDate()===25))return 'Feliz Navidad';
    const dia=Math.floor(Date.UTC(fecha.getFullYear(),fecha.getMonth(),fecha.getDate())/86400000);
    return lista[((dia%lista.length)+lista.length)%lista.length];
  };
}
// Fuegos artificiales de Año Nuevo. Un toque en un lugar vacío de Inicio (o de la
// portada) sube un cohete hasta ahí; el botón de la barra tira tres, también con
// teclado. El lienzo no recibe toques: notas y botones responden igual. Solo hay
// cuadros mientras queda algo en el aire. Con movimiento reducido no hay cohete
// ni lluvia: el fuego aparece quieto y se desvanece.
const FUEGOS={
  colores:{claro:['#0d9488','#7c5ce0','#c98612'],oscuro:['#2dd4bf','#a78bfa','#f3c969']},
  // El 7 de GradeHub, en una grilla de 6×8. Sale uno de cada siete.
  siete:[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[5,1],[4.5,2],[4,3],[3.5,4],[3,5],[2.5,6],[2,7]],
  maximo:700,cohetes:[],chispas:[],lienzo:null,cuadro:0,antes:0,cuenta:0,medianoche:0,saludo:false,pista:false,toque:null,
};
const fuegosQuietos=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function lienzoFuegos(){
  let c=FUEGOS.lienzo;
  if(!c){
    c=FUEGOS.lienzo=document.createElement('canvas');
    c.className='fuegos';c.setAttribute('aria-hidden','true');
    document.body.appendChild(c);
  }
  const dpr=Math.min(window.devicePixelRatio||1,2),w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
  const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  return g;
}
function tirarFuego(x,y,espera=0){
  if(!hayAnoNuevo()||document.hidden)return;
  const n=FUEGOS.cuenta++,quieto=fuegosQuietos();
  const colores=FUEGOS.colores[prefersDark()?'oscuro':'claro'];
  const f={x,y,espera,t:0,color:colores[n%3],otro:colores[(n+1)%3],forma:n%7===6?'siete':['peonia','anillo','sauce'][n%3],
    x0:x+(innerWidth/2-x)*.18,y0:innerHeight+8,dura:quieto?0:.42+.25*Math.max(0,1-y/innerHeight)};
  FUEGOS.cohetes.push(f);
  if(!FUEGOS.cuadro){FUEGOS.antes=0;FUEGOS.cuadro=requestAnimationFrame(cuadroFuegos);}
}
function reventarFuego(f){
  const quieto=fuegosQuietos(),r=Math.min(150,Math.max(95,innerWidth*.28)),puntos=[];
  if(f.forma==='siete')FUEGOS.siete.forEach(([a,b],i,l)=>{
    puntos.push([(a-2.5)/4.4,(b-3.5)/4.4]);
    const s=l[i+1];if(s)puntos.push([((a+s[0])/2-2.5)/4.4,((b+s[1])/2-3.5)/4.4]);
  });
  else{
    const n=f.forma==='anillo'?40:f.forma==='sauce'?56:84;
    for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2+Math.random()*.08,d=f.forma==='anillo'?.92:.3+.7*Math.sqrt(Math.random());
      puntos.push([Math.cos(a)*d,Math.sin(a)*d]);
    }
    if(f.forma==='anillo')for(let i=0;i<18;i++){const a=i/18*Math.PI*2;puntos.push([Math.cos(a)*.42,Math.sin(a)*.42,1]);}
  }
  const libre=FUEGOS.maximo-FUEGOS.chispas.length;
  puntos.slice(0,Math.max(0,libre)).forEach(([a,b,segundo],i)=>FUEGOS.chispas.push({
    x:f.x,y:f.y,dx:a*r,dy:b*r,t:0,quieto,
    vida:quieto?.9:(f.forma==='sauce'?1.7:f.forma==='siete'?1.6:1.15)*(f.forma==='siete'?1:.8+Math.random()*.4),
    cae:f.forma==='sauce'?95:f.forma==='siete'?14:42,cola:f.forma==='siete'?.035:f.forma==='sauce'?.17:.1,
    ancho:f.forma==='siete'?4.4:f.forma==='sauce'?2:2.8,
    color:f.forma==='sauce'?f.color:segundo||(f.forma==='peonia'&&i%3===0)?f.otro:f.color,
  }));
}
// Dónde va una chispa a los t segundos: se abre rápido, frena en el aire y cae.
const lugarChispa=(c,t)=>{const k=1-Math.exp(-4.2*Math.max(0,t));return [c.x+c.dx*k,c.y+c.dy*k+c.cae*t*t];};
function cuadroFuegos(ahora){
  const F=FUEGOS,dt=F.antes?Math.min(.05,(ahora-F.antes)/1000):0,g=lienzoFuegos();
  F.antes=ahora;g.clearRect(0,0,innerWidth,innerHeight);g.lineCap='round';
  F.cohetes=F.cohetes.filter(f=>{
    if(f.espera>0){f.espera-=dt;return true;}
    f.t+=dt;
    if(f.t>=f.dura){reventarFuego(f);return false;}
    const en=t=>{const k=1-Math.pow(1-Math.max(0,t)/f.dura,2);return [f.x0+(f.x-f.x0)*k,f.y0+(f.y-f.y0)*k];};
    const [x,y]=en(f.t),[a,b]=en(f.t-.07);
    g.globalAlpha=.9;g.strokeStyle=f.color;g.lineWidth=2.6;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke();
    return true;
  });
  F.chispas=F.chispas.filter(c=>{
    c.t+=dt;if(c.t>=c.vida)return false;
    const resta=1-c.t/c.vida,t=c.quieto?.6:c.t,[x,y]=lugarChispa(c,t),[a,b]=lugarChispa(c,t-c.cola);
    g.globalAlpha=Math.min(1,resta*1.8);g.strokeStyle=c.color;g.lineWidth=c.quieto?c.ancho:c.ancho*(.45+.55*resta);
    g.beginPath();g.moveTo(a,b);g.lineTo(x,y+.01);g.stroke();
    // La punta brilla más que la cola.
    g.fillStyle=c.color;g.beginPath();g.arc(x,y,g.lineWidth*.85,0,6.3);g.fill();
    return true;
  });
  g.globalAlpha=1;
  F.cuadro=F.cohetes.length||F.chispas.length?requestAnimationFrame(cuadroFuegos):0;
  if(!F.cuadro)apagarFuegos();
}
function apagarFuegos(){
  const F=FUEGOS;
  if(F.cuadro)cancelAnimationFrame(F.cuadro);
  F.cuadro=0;F.cohetes=[];F.chispas=[];
  if(F.lienzo){F.lienzo.remove();F.lienzo=null;}
}
function tandaFuegos(cuantos,cada=.28){
  const n=fuegosQuietos()?1:cuantos;
  for(let i=0;i<n;i++)tirarFuego(innerWidth*(n===1?.5:.2+.6*((i*.618+.1)%1)),innerHeight*(.2+.22*((i*.41)%1)),i*cada);
}
const seVeEnPantalla=el=>{const r=el&&el.getBoundingClientRect&&el.getBoundingClientRect();return !!r&&r.width>0&&r.left<innerWidth&&r.right>0;};
// Una tanda al abrir, para que se note que está; después los tira cada uno.
function saludarConFuegos(){
  if(FUEGOS.saludo||!hayAnoNuevo())return;
  FUEGOS.saludo=true;
  setTimeout(()=>{
    if(fuegosQuietos()||document.querySelector('#modal.open,.confirm-overlay.open,.tuto'))return;
    if(seVeEnPantalla(document.getElementById('screen-home'))||seVeEnPantalla(document.getElementById('landing')))tandaFuegos(3);
  },900);
}
function prepararFuegos(prendido){
  const barra=document.querySelector('#screen-home .topbar');
  let boton=barra&&barra.querySelector('.fuegos-boton');
  if(!prendido){if(boton)boton.remove();clearTimeout(FUEGOS.medianoche);FUEGOS.medianoche=0;apagarFuegos();return;}
  if(barra&&!boton){
    boton=document.createElement('button');
    boton.type='button';boton.className='topbar-icono fuegos-boton';
    boton.setAttribute('aria-label','Tirar fuegos artificiales');
    boton.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.0 6.0L12.0 2.2M14.4 7.2L17.4 4.8M14.9 9.7L18.6 10.6M9.6 7.2L6.6 4.8M9.1 9.7L5.4 10.6M12 13v8.5"/><circle cx="12" cy="9" r=".8" fill="currentColor" stroke="none"/></svg>';
    boton.addEventListener('click',()=>{
      vibrar('toque');tandaFuegos(3,.16);
      if(!FUEGOS.pista){FUEGOS.pista=true;showToast('También puedes tocar la pantalla');}
    });
    barra.insertBefore(boton,barra.querySelector('.herramientas-inicio'));
  }
  // Si está abierta justo a las doce, saluda sola.
  const hoy=new Date(),falta=new Date(hoy.getFullYear()+1,0,1)-hoy;
  if(!FUEGOS.medianoche&&falta<86400000)FUEGOS.medianoche=setTimeout(()=>{
    FUEGOS.medianoche=0;if(!hayAnoNuevo())return;
    if(seVeEnPantalla(document.getElementById('screen-home'))){renderHome();tandaFuegos(12,.4);}
  },falta+200);
}
// Un toque corto y quieto donde no hay nada que apretar. Deslizar no dispara.
document.addEventListener('pointerdown',e=>{FUEGOS.toque=e.isPrimary?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null;},{passive:true});
document.addEventListener('pointerup',e=>{
  const p=FUEGOS.toque;FUEGOS.toque=null;
  if(!p||e.button||!hayAnoNuevo()||e.timeStamp-p.t>500||Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)return;
  const el=e.target;
  if(!el.closest||!el.closest('#screen-home,#landing')||el.closest('.bottom-nav,button,a,input,select,textarea,label,summary,[role="button"],[onclick],[data-accion]')||getComputedStyle(el).cursor==='pointer')return;
  tirarFuego(e.clientX,e.clientY);
},{passive:true});
document.addEventListener('pointercancel',()=>{FUEGOS.toque=null;});
document.addEventListener('visibilitychange',()=>{if(document.hidden)apagarFuegos();});
// El último tema visto se recuerda en este navegador para no parpadear al
// abrir; el servidor manda apenas responde.
const CLAVE_TEMA_FESTIVO='gradehub_tema_festivo';
function ponerTemaFestivo(tema){
  temaFestivo=tema||null;
  try{tema?localStorage.setItem(CLAVE_TEMA_FESTIVO,tema):localStorage.removeItem(CLAVE_TEMA_FESTIVO);}catch(e){}
  applyTheme();
  if(hayAnoNuevo())saludarConFuegos();
}
try{temaFestivo=localStorage.getItem(CLAVE_TEMA_FESTIVO);}catch(e){}
applyTheme();
// Sin conexión o sin el SQL aplicado se queda con lo que había.
if(hayAnoNuevo())saludarConFuegos();
if(supabaseClient)supabaseClient.rpc('tema_festivo_activo').then(({data,error})=>{if(!error)ponerTemaFestivo(data);},()=>{});
