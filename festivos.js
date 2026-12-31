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
// teclado. Las formas salen de una bolsa barajada, así no se repiten seguidas:
// algunas escriben «Feliz año nuevo», «2027», «GradeHub» o un 7,0. Tocar rápido
// agranda los fuegos y al décimo sale un final; cada 7 a 14 toques, una sorpresa.
// Mientras hay algo en el aire la pantalla se oscurece un poco, y se aclara al
// tiro si la persona aprieta algo. El lienzo no recibe toques y solo hay cuadros
// mientras queda algo volando. Con movimiento reducido no hay cohete, sorpresas
// ni velo: el fuego aparece quieto y se desvanece.
const FUEGOS={
  colores:['#2dd4bf','#a78bfa','#f3c969','#7dd3fc','#f0abfc'],
  quietos:['#0d9488','#7c5ce0','#c98612'],
  formas:['peonia','crisantemo','anillo','sauce','palma','cruzado','corazon','crepita'],
  maximo:900,cohetes:[],chispas:[],letreros:[],sorpresas:[],destellos:[],bolsas:{},
  lienzo:null,cuadro:0,antes:0,velo:0,cuenta:0,racha:0,ultimo:0,faltan:0,medianoche:0,saludo:false,pista:false,toque:null,
};
const fuegosQuietos=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const alAzar=(a,b)=>a+Math.random()*(b-a);
const letrerosAnoNuevo=()=>{const h=new Date();return ['Feliz\naño nuevo',String(h.getFullYear()+(h.getMonth()===11?1:0)),'GradeHub'];};
// Saca de una bolsa barajada; al vaciarse la rellena sin repetir la última.
function sacarDeBolsa(nombre,todas){
  const b=FUEGOS.bolsas[nombre]=FUEGOS.bolsas[nombre]||{quedan:[],ultima:null};
  if(!b.quedan.length){
    b.quedan=todas.slice();
    for(let i=b.quedan.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b.quedan[i],b.quedan[j]]=[b.quedan[j],b.quedan[i]];}
    if(b.quedan.length>1&&b.quedan[b.quedan.length-1]===b.ultima)b.quedan.unshift(b.quedan.pop());
  }
  return b.ultima=b.quedan.pop();
}
const formaAlAzar=()=>sacarDeBolsa('formas',[...FUEGOS.formas,...letrerosAnoNuevo().map(t=>'='+t),'=7,0']);
function lienzoFuegos(){
  let c=FUEGOS.lienzo;
  if(!c){
    c=FUEGOS.lienzo=document.createElement('canvas');
    c.className='fuegos';c.setAttribute('aria-hidden','true');
    document.body.appendChild(c);
  }
  const dpr=Math.min(window.devicePixelRatio||1,FUEGOS.pesado?1:2),w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
  const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  return g;
}
function moverFuegos(){if(!FUEGOS.cuadro){FUEGOS.antes=0;FUEGOS.cuadro=requestAnimationFrame(cuadroFuegos);}}
// forma: una de FUEGOS.formas, o '=texto' para un letrero.
function tirarFuego(x,y,{espera=0,forma=formaAlAzar(),fuerza=1,desde=null}={}){
  if(!hayAnoNuevo()||document.hidden)return;
  const quieto=fuegosQuietos(),paleta=quieto&&!prefersDark()?FUEGOS.quietos:FUEGOS.colores,n=FUEGOS.cuenta++;
  FUEGOS.cohetes.push({x,y,espera,forma,fuerza,t:0,color:paleta[n%paleta.length],otro:paleta[(n+2)%paleta.length],
    x0:desde?desde[0]:x+(innerWidth/2-x)*.18+alAzar(-20,20),y0:desde?desde[1]:innerHeight+8,dura:quieto?0:.38+.25*Math.max(0,1-y/innerHeight)});
  moverFuegos();
}
// Los puntos de un texto, sacados de dibujarlo aparte. Se guardan por ancho.
const _puntosTexto=new Map();
function puntosDeTexto(texto){
  const ancho=Math.min(innerWidth*.86,texto.length<5?300:460),clave=texto+'|'+Math.round(ancho);
  if(_puntosTexto.has(clave))return _puntosTexto.get(clave);
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),lineas=texto.split('\n');
  const fuente=px=>`800 ${px}px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif`;
  g.font=fuente(100);
  const px=Math.min(150,100*ancho/Math.max(...lineas.map(l=>g.measureText(l).width)));
  c.width=Math.ceil(ancho)+8;c.height=Math.ceil(px*1.08*lineas.length+px*.3);
  g.font=fuente(px);g.textAlign='center';g.textBaseline='middle';
  lineas.forEach((l,i)=>g.fillText(l,c.width/2,px*(.65+1.08*i)));
  const {data}=g.getImageData(0,0,c.width,c.height),paso=Math.max(3.7,px/12.5),puntos=[];
  for(let y=paso/2,fila=0;y<c.height;y+=paso,fila++)for(let x=paso/2+(fila%2)*paso/2;x<c.width;x+=paso)
    if(data[(Math.floor(y)*c.width+Math.floor(x))*4+3]>140)puntos.push([x-c.width/2,y-c.height/2,Math.random(),alAzar(-1,1)]);
  const r={puntos,paso,ancho:c.width,alto:c.height,texto:c};
  _puntosTexto.set(clave,r);return r;
}
// Una dirección en una esfera, vista de frente: junta más chispas en el borde.
const enEsfera=()=>{const z=alAzar(-1,1),a=alAzar(0,Math.PI*2),r=Math.sqrt(1-z*z);return [Math.cos(a)*r,Math.sin(a)*r];};
function chispa(c){if(FUEGOS.chispas.length<FUEGOS.maximo)FUEGOS.chispas.push({t:0,vida:1.2,cae:45,cola:.09,ancho:2.6,frena:4.2,quieto:fuegosQuietos(),...c});}
function reventarFuego(f){
  const {x,y,color,otro}=f,quieto=fuegosQuietos();
  if(!quieto)FUEGOS.destellos.push({x,y,color,t:0,r:f.forma[0]==='='?150:120*f.fuerza});
  if(!f.callado)vibrar('toque');
  if(f.forma[0]==='='){
    const d=puntosDeTexto(f.forma.slice(1)),m=8;
    FUEGOS.letreros.push({...d,color,otro,t:0,quieto,x:Math.min(innerWidth-d.ancho/2-m,Math.max(d.ancho/2+m,x)),y:Math.min(innerHeight-d.alto/2-90,Math.max(d.alto/2+60,y))});
    if(!quieto)for(let i=0;i<26;i++){const a=i/26*Math.PI*2,r=d.ancho*.62;chispa({x,y,dx:Math.cos(a)*r,dy:Math.sin(a)*r*.7,color:otro,ancho:2,vida:alAzar(.7,1)});}
    return;
  }
  const r=Math.min(170,Math.max(105,innerWidth*.31))*f.fuerza*alAzar(.92,1.1),pon=(a,b,mas)=>chispa({x,y,dx:a*r,dy:b*r,color,...mas});
  const vida=(a,b)=>quieto?.9:alAzar(a,b);
  if(f.forma==='anillo'){
    const giro=alAzar(0,Math.PI),chato=alAzar(.35,1);
    for(let i=0;i<44;i++){const a=i/44*Math.PI*2,p=Math.cos(a),q=Math.sin(a)*chato;pon(p*Math.cos(giro)-q*Math.sin(giro),p*Math.sin(giro)+q*Math.cos(giro),{vida:vida(1.1,1.3)});}
    for(let i=0;i<34;i++){const [a,b]=enEsfera();pon(a*.45,b*.45,{color:otro,vida:vida(.9,1.3)});}
  }else if(f.forma==='sauce'){
    for(let i=0;i<64;i++){const [a,b]=enEsfera();pon(a*.95,b*.95,{color:'#f3c969',luego:'#fde9b8',cae:105,cola:.2,ancho:2,vida:vida(1.7,2.3)});}
  }else if(f.forma==='palma'){
    for(let i=0;i<11;i++){const a=i/11*Math.PI*2+alAzar(-.1,.1);for(let j=0;j<5;j++)pon(Math.cos(a)*(1.15-j*.13),Math.sin(a)*(1.15-j*.13)-.15,{cae:85,cola:.2,ancho:4-j*.5,luego:otro,vida:vida(1.4,1.7)});}
  }else if(f.forma==='cruzado'){
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;pon(Math.cos(a),Math.sin(a),{ancho:3.4,cola:.14,vida:quieto?.9:.5,parte:quieto?null:otro});}
  }else if(f.forma==='corazon'){
    for(let i=0;i<54;i++){const a=i/54*Math.PI*2;pon(.062*16*Math.sin(a)**3,-.062*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),{color:'#f0abfc',luego:'#a78bfa',cae:16,cola:.05,ancho:3.4,vida:vida(1.5,1.8)});}
  }else{
    const cris=f.forma==='crisantemo',crepita=f.forma==='crepita';
    for(let i=0;i<(cris?96:84);i++){const [a,b]=enEsfera();pon(a,b,{color:!cris&&i%3===0?otro:color,luego:cris?'#fde9b8':null,cola:cris?.18:.1,vida:vida(1.1,1.6),brilla:crepita});}
    if(!cris)for(let i=0;i<20;i++){const [a,b]=enEsfera();pon(a*.4,b*.4,{color:'#fff',ancho:2,vida:vida(.6,.9)});}
  }
}
// Sorpresas. Cada una se dibuja sola y avisa cuando termina.
// Safari viejo no trae roundRect: ahí las esquinas van rectas.
const cajaFuego=(g,...m)=>g.roundRect?g.roundRect(...m):g.rect(...m.slice(0,4));
const SORPRESAS={
  // Una botella que sube, tirita y se destapa: el corcho revienta en «2027».
  botella(s,g){
    const alto=Math.min(230,innerHeight*.3),e=alto/230,sube=1-Math.pow(1-Math.min(1,s.t/.45),3),baja=Math.max(0,(s.t-3)/.4);
    const y=innerHeight+20-(alto*.98)*sube+alto*1.2*baja*baja,tirita=s.t>.5&&s.t<1.25?Math.sin(s.t*62)*(s.t-.5)*.09:0,giro=.12+tirita;
    const boca=[s.x+Math.sin(giro)*200*e,y+170*e-Math.cos(giro)*200*e+20*e];
    if(s.t>1.25&&!s.pum){
      s.pum=true;vibrar('exito');
      tirarFuego(innerWidth/2,innerHeight*.3,{forma:'='+letrerosAnoNuevo()[1],desde:boca,fuerza:1.1});
      FUEGOS.destellos.push({x:boca[0],y:boca[1],color:'#fde9b8',t:0,r:90});
    }
    if(s.t>1.25&&s.t<2.7){
      s.debe=(s.debe||0)+s.dt*190*(1-(s.t-1.25)/1.6);
      for(;s.debe>1;s.debe--){const a=giro+alAzar(-.34,.34),v=alAzar(110,330)*(1.25-(s.t-1.25)*.6);chispa({x:boca[0],y:boca[1],dx:Math.sin(a)*v,dy:-Math.cos(a)*v,color:Math.random()<.35?'#f3c969':'#fffdf4',cae:290,cola:.035,ancho:alAzar(2.5,5.5),frena:2.6,vida:alAzar(.7,1.2)});}
    }
    g.save();g.translate(s.x,y+190*e);g.rotate(giro);g.scale(e,e);
    g.fillStyle='#17604f';g.beginPath();g.moveTo(-34,30);g.lineTo(-34,-70);g.bezierCurveTo(-34,-112,-12,-112,-12,-140);g.lineTo(-12,-186);g.lineTo(12,-186);g.lineTo(12,-140);g.bezierCurveTo(12,-112,34,-112,34,-70);g.lineTo(34,30);g.closePath();g.fill();
    g.fillStyle='rgba(255,255,255,.2)';g.beginPath();cajaFuego(g,-26,-72,7,96,4);g.fill();
    g.fillStyle='#e0b04a';g.beginPath();g.moveTo(-14,-190);g.lineTo(14,-190);g.lineTo(14,-140);g.lineTo(0,-128);g.lineTo(-14,-140);g.closePath();g.fill();
    g.fillStyle='#faf6ea';g.beginPath();cajaFuego(g,-34,-52,68,54,3);g.fill();
    g.fillStyle='#17604f';g.font='800 27px -apple-system,BlinkMacSystemFont,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('7,0',0,-24);
    if(!s.pum){g.fillStyle='#c99a63';g.beginPath();cajaFuego(g,-9,-206,18,18,4);g.fill();}
    g.restore();
    return s.t<3.4;
  },
  // La maleta que se saca a dar la vuelta para viajar en el año.
  maleta(s,g){
    const k=s.t/2.7,x=-80+(innerWidth+160)*k,salto=Math.abs(Math.sin(s.t*8)),y=innerHeight*.72-salto*16;
    s.debe=(s.debe||0)+s.dt*55;
    for(;s.debe>1;s.debe--)chispa({x:x-40,y:y+44,dx:alAzar(-90,-20),dy:alAzar(-55,10),color:FUEGOS.colores[Math.floor(Math.random()*5)],ancho:3,cae:60,cola:.03,vida:alAzar(.5,.9)});
    g.save();g.translate(x,y);g.rotate(.1-salto*.12);
    g.strokeStyle='#e8d9bd';g.lineWidth=5;g.beginPath();cajaFuego(g,-15,-54,30,26,7);g.stroke();
    g.fillStyle='#7c5ce0';g.beginPath();cajaFuego(g,-46,-34,92,68,10);g.fill();
    g.fillStyle='#f3c969';g.fillRect(-27,-34,8,68);g.fillRect(19,-34,8,68);
    g.fillStyle='#fff';g.font='800 17px -apple-system,BlinkMacSystemFont,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(letrerosAnoNuevo()[1].slice(2),0,1);
    g.fillStyle='#1d1d2b';for(const a of [-30,30]){g.beginPath();g.arc(a,38,6,0,6.3);g.fill();}
    g.restore();
    return k<1;
  },
  // Doce uvas en círculo, una por campanada, y revientan juntas.
  uvas(s,g){
    const r=Math.min(130,innerWidth*.32),cx=innerWidth/2,cy=innerHeight*.4,cada=.14,fin=12*cada+.35;
    if(s.t>=fin){
      for(let i=0;i<12;i++){const a=i/12*Math.PI*2-Math.PI/2,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;for(let j=0;j<14;j++){const b=j/14*Math.PI*2;chispa({x,y,dx:Math.cos(b)*58+Math.cos(a)*50,dy:Math.sin(b)*58+Math.sin(a)*50,color:j%2?'#a78bfa':'#f0abfc',vida:alAzar(.9,1.3)});}}
      vibrar('exito');tirarFuego(cx,cy,{forma:'='+letrerosAnoNuevo()[0],desde:[cx,cy+40]});
      return false;
    }
    for(let i=0;i<12;i++){
      const t=s.t-i*cada;if(t<0)break;
      const a=i/12*Math.PI*2-Math.PI/2,k=t<.12?t/.12*1.2:Math.max(1,1.2-(t-.12)*2),R=17*k,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
      if(i>=(s.van||0)){s.van=i+1;vibrar('toque');}
      g.fillStyle='#7c4fd0';g.beginPath();g.arc(x,y,R,0,6.3);g.fill();
      g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(x-R*.35,y-R*.4,R*.24,R*.16,-.7,0,6.3);g.fill();
      g.strokeStyle='#8fae6a';g.lineWidth=3;g.beginPath();g.moveTo(x,y-R);g.lineTo(x+3,y-R-7*k);g.stroke();
    }
    return true;
  },
};
function soltarSorpresa(cual){
  if(FUEGOS.sorpresas.length||fuegosQuietos())return false;
  FUEGOS.sorpresas.push({cual,t:0,dt:0,x:innerWidth*.42});moverFuegos();return true;
}
// Lo que hace cada toque: racha, final al décimo seguido y sorpresas al azar.
function jugarFuego(x,y){
  const F=FUEGOS,ahora=performance.now();
  F.racha=ahora-F.ultimo<1100?F.racha+1:1;F.ultimo=ahora;
  if(!F.faltan)F.faltan=Math.round(alAzar(7,14));
  if(--F.faltan===0){
    // La primera siempre es la botella; después, las tres barajadas.
    const cual=F.bolsas.sorpresas?sacarDeBolsa('sorpresas',Object.keys(SORPRESAS)):(F.bolsas.sorpresas={quedan:['maleta','uvas'],ultima:'botella'}).ultima;
    if(soltarSorpresa(cual))return;
  }
  if(F.racha>=10){F.racha=0;tandaFuegos(8,.13);return;}
  tirarFuego(x,y,{fuerza:1+Math.min(F.racha-1,7)*.05});
}
// Dónde va una chispa a los t segundos: se abre rápido, frena en el aire y cae.
const lugarChispa=(c,t)=>{const s=Math.max(0,t),k=1-Math.exp(-c.frena*s);return [c.x+c.dx*k,c.y+c.dy*k+c.cae*s*s];};
function dibujarLetrero(g,l){
  const entra=l.quieto?1:1-Math.exp(-7*l.t),cae=Math.max(0,l.t-1.55),lado=l.paso*.8,resta=l.quieto?1-l.t/1.4:1-cae/1.05;
  if(resta<=0)return false;
  // Un resplandor del color detrás de las letras, que se apaga antes de que caigan.
  if(!l.quieto){
    if(!l.halo){
      const h=l.halo=document.createElement('canvas'),k=h.getContext('2d');h.width=l.ancho+80;h.height=l.alto+80;
      k.shadowColor=l.color;k.shadowBlur=22;k.shadowOffsetX=5000;k.drawImage(l.texto,40-5000,40);
    }
    const luz=Math.min(1,Math.max(0,(l.t-.12)*4))*Math.max(0,1-cae*3);
    if(luz>0){g.globalAlpha=luz*.75;g.drawImage(l.halo,l.x-l.halo.width/2,l.y-l.halo.height/2);}
  }
  // Dos grupos que titilan por turnos: el texto nunca se apaga entero.
  for(const grupo of [0,1]){
    g.globalAlpha=Math.min(1,resta*1.6)*(l.quieto?1:.88+.12*Math.sin(l.t*9+grupo*Math.PI));
    g.fillStyle=grupo&&!l.quieto?'#fff':l.color;g.beginPath();
    for(const [a,b,s,v] of l.puntos)if((s<.16?1:0)===grupo){
      const x=l.x+a*entra+v*cae*26,y=l.y+b*entra+cae*cae*(60+190*s);
      g.moveTo(x+lado/2,y);g.arc(x,y,lado/2,0,6.3);
    }
    g.fill();
  }
  return true;
}
// Un halo por color, dibujado una vez: brilla sin el costo de shadowBlur.
const _halos={};
function haloFuego(color){
  if(_halos[color])return _halos[color];
  const c=document.createElement('canvas');c.width=c.height=32;
  const g=c.getContext('2d'),l=g.createRadialGradient(16,16,0,16,16,16);
  l.addColorStop(0,color);l.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=l;g.fillRect(0,0,32,32);
  return _halos[color]=c;
}
// Si algo falla, se apaga: nunca queda un velo pegado sobre las notas.
function cuadroFuegos(ahora){try{pintarFuegos(ahora);}catch(e){apagarFuegos();}}
function pintarFuegos(ahora){
  const F=FUEGOS,dt=F.antes?Math.min(.05,(ahora-F.antes)/1000):0,g=lienzoFuegos(),quieto=fuegosQuietos();
  // Un teléfono que no da abasto deja los halos y la doble resolución por el
  // resto de la visita: primero que se mueva parejo.
  F.ritmo=(F.ritmo||16)*.85+(F.antes?Math.min(80,ahora-F.antes):16)*.15;
  if(F.ritmo>23)F.pesado=true;
  F.antes=ahora;g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,innerWidth,innerHeight);g.lineCap='round';
  const vivo=()=>F.cohetes.length||F.chispas.length||F.letreros.length||F.sorpresas.length;
  // El velo entra y sale de a poco: nunca un parpadeo.
  const meta=quieto||!vivo()?0:.8;
  F.velo+=Math.sign(meta-F.velo)*Math.min(Math.abs(meta-F.velo),dt*(meta?2.6:1.9));
  if(F.velo>0){g.fillStyle=`rgba(9,8,28,${F.velo.toFixed(3)})`;g.fillRect(0,0,innerWidth,innerHeight);}
  F.destellos=F.destellos.filter(d=>{
    d.t+=dt;const k=1-d.t/.4;if(k<=0)return false;
    const luz=g.createRadialGradient(d.x,d.y,0,d.x,d.y,d.r);luz.addColorStop(0,d.color);luz.addColorStop(1,'rgba(0,0,0,0)');
    g.globalAlpha=k*.38;g.fillStyle=luz;g.fillRect(d.x-d.r,d.y-d.r,d.r*2,d.r*2);return true;
  });
  F.cohetes=F.cohetes.filter(f=>{
    if(f.espera>0){f.espera-=dt;return true;}
    f.t+=dt;
    if(f.t>=f.dura){reventarFuego(f);return false;}
    const en=t=>{const k=1-Math.pow(1-Math.max(0,t)/f.dura,2);return [f.x0+(f.x-f.x0)*k,f.y0+(f.y-f.y0)*k];};
    const [x,y]=en(f.t),[a,b]=en(f.t-.08);
    g.globalAlpha=.9;g.strokeStyle=f.color;g.lineWidth=3;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke();
    g.fillStyle='#fff';g.beginPath();g.arc(x,y,2.6,0,6.3);g.fill();
    if(Math.random()<.7)chispa({x,y,dx:alAzar(-14,14),dy:alAzar(5,30),color:'#f3c969',ancho:1.6,cola:.02,vida:alAzar(.25,.5)});
    return true;
  });
  const parten=[];
  F.chispas=F.chispas.filter(c=>{
    c.t+=dt;
    if(c.t>=c.vida){if(c.parte)parten.push(c);return false;}
    const resta=1-c.t/c.vida,t=c.quieto?.6:c.t,[x,y]=lugarChispa(c,t),[a,b]=lugarChispa(c,t-c.cola),color=c.luego&&resta<.5?c.luego:c.color;
    g.globalAlpha=Math.min(1,resta*1.9)*(c.brilla&&resta<.55?(Math.random()<.5?.25:1):1);
    g.strokeStyle=color;g.lineWidth=c.quieto?c.ancho:c.ancho*(.4+.6*resta);
    g.beginPath();g.moveTo(a,b);g.lineTo(x,y+.01);g.stroke();
    if(!c.quieto&&!F.pesado){const d=c.ancho*6,a=g.globalAlpha;g.globalAlpha=a*.5;g.drawImage(haloFuego(color),x-d/2,y-d/2,d,d);g.globalAlpha=a;}
    // La punta brilla más que la cola: recién abierta es casi blanca.
    g.fillStyle=!c.quieto&&(resta>.72||(c.brilla&&resta<.55))?'#fff':color;g.beginPath();g.arc(x,y,g.lineWidth*.8,0,6.3);g.fill();
    return true;
  });
  for(const c of parten){const [x,y]=lugarChispa(c,c.t);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;chispa({x,y,dx:Math.cos(a)*46,dy:Math.sin(a)*46,color:c.parte,vida:alAzar(.7,1),ancho:2.4});}}
  F.letreros=F.letreros.filter(l=>{l.t+=dt;return dibujarLetrero(g,l);});
  g.globalAlpha=1;
  F.sorpresas=F.sorpresas.filter(s=>{s.dt=dt;s.t+=dt;return SORPRESAS[s.cual](s,g);});
  g.globalAlpha=1;
  if(vivo()||F.velo>0||F.destellos.length)F.cuadro=requestAnimationFrame(cuadroFuegos);
  else{F.cuadro=0;apagarFuegos();}
}
function apagarFuegos(suave=false){
  const F=FUEGOS,c=F.lienzo;
  if(F.cuadro)cancelAnimationFrame(F.cuadro);
  F.cuadro=0;F.velo=0;F.cohetes=[];F.chispas=[];F.letreros=[];F.sorpresas=[];F.destellos=[];
  if(!c)return;
  F.lienzo=null;
  if(suave){c.classList.add('fuegos-sale');setTimeout(()=>c.remove(),200);}else c.remove();
}
function tandaFuegos(cuantos,cada=.28,letreros=[]){
  const n=fuegosQuietos()?1:cuantos;
  for(let i=0;i<n;i++){
    // El letrero va al medio y al final, para que nada lo tape.
    const texto=letreros[letreros.length-n+i];
    if(texto)tirarFuego(innerWidth/2,innerHeight*.34,{espera:i*cada,forma:'='+texto});
    else tirarFuego(innerWidth*(n===1?.5:.18+.64*((i*.618+.1)%1)),innerHeight*(.17+.3*((i*.41)%1)),{espera:i*cada,forma:sacarDeBolsa('tanda',FUEGOS.formas)});
  }
}
const seVeEnPantalla=el=>{const r=el&&el.getBoundingClientRect&&el.getBoundingClientRect();return !!r&&r.width>0&&r.left<innerWidth&&r.right>0;};
// Una tanda la primera vez que se abre cada día; después los tira cada uno.
const CLAVE_FUEGOS_DIA='gradehub_fuegos_dia';
function saludarConFuegos(){
  if(FUEGOS.saludo||!hayAnoNuevo())return;
  FUEGOS.saludo=true;
  setTimeout(()=>{
    if(fuegosQuietos()||document.querySelector('#modal.open,.confirm-overlay.open,.tuto'))return;
    if(!seVeEnPantalla(document.getElementById('screen-home'))&&!seVeEnPantalla(document.getElementById('landing')))return;
    const dia=new Date().toDateString();
    try{if(localStorage.getItem(CLAVE_FUEGOS_DIA)===dia)return;localStorage.setItem(CLAVE_FUEGOS_DIA,dia);}catch(e){}
    tandaFuegos(3,.28,[letrerosAnoNuevo()[1]]);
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
      tandaFuegos(3,.16,[sacarDeBolsa('boton',letrerosAnoNuevo())]);
      if(!FUEGOS.pista){FUEGOS.pista=true;showToast('También puedes tocar la pantalla');}
    });
    barra.insertBefore(boton,barra.querySelector('.herramientas-inicio'));
  }
  // Si está abierta justo a las doce, saluda sola.
  const hoy=new Date(),falta=new Date(hoy.getFullYear()+1,0,1)-hoy;
  if(!FUEGOS.medianoche&&falta<86400000)FUEGOS.medianoche=setTimeout(()=>{
    FUEGOS.medianoche=0;if(!hayAnoNuevo())return;
    if(seVeEnPantalla(document.getElementById('screen-home'))){renderHome();tandaFuegos(14,.38,letrerosAnoNuevo().slice(0,2).reverse());}
  },falta+200);
}
// Un toque corto y quieto donde no hay nada que apretar. Deslizar no dispara.
document.addEventListener('pointerdown',e=>{FUEGOS.toque=e.isPrimary?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null;},{passive:true});
document.addEventListener('pointerup',e=>{
  const p=FUEGOS.toque;FUEGOS.toque=null;
  if(!p||e.button||!hayAnoNuevo()||e.timeStamp-p.t>500||Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)return;
  const el=e.target;
  if(!el.closest||!el.closest('#screen-home,#landing')||el.closest('.bottom-nav,button,a,input,select,textarea,label,summary,[role="button"],[onclick],[data-accion]')||getComputedStyle(el).cursor==='pointer'){
    // Va a hacer otra cosa: se despeja altiro. El botón de los fuegos no cuenta.
    if(FUEGOS.lienzo&&!(el.closest&&el.closest('.fuegos-boton')))apagarFuegos(true);
    return;
  }
  jugarFuego(e.clientX,e.clientY);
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
