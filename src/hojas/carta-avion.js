// La carta se dobla y sale como avión de papel (Lucas, 2026-12-31). Es la misma
// hoja donde se escribió: el texto queda adentro y el revés lleva el color del ramo.
// Doblarse ES la espera: si el servidor falla, se desdobla con todo lo escrito.
//
// Un avión de papel cabe en una idea: todos los pliegues pasan por la punta. La
// hoja se parte en sectores alrededor de ella y cada uno gira con los pliegues que
// le tocan. Va en un canvas que no recibe toques y vive solo mientras se mueve.
const AVION_PLIEGUES=[[160,300],[400,280],[660,260]],AVION_LISTO=940,AVION_VUELO=820,AVION_LLEGADA=900;
const AVION_GRADO=Math.PI/180,AVION_QUILLA=8*AVION_GRADO;
function avionEntre(t,desde,dura){const x=Math.min(1,Math.max(0,(t-desde)/dura));return x<.5?4*x*x*x:1-Math.pow(2-2*x,3)/2;}
function avionPor(a,b){const m=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)m.push(a[i*3]*b[j]+a[i*3+1]*b[j+3]+a[i*3+2]*b[j+6]);return m;}
function avionGiro(x,y,z,g){
  const c=Math.cos(g),s=Math.sin(g),k=1-c;
  return [c+x*x*k,x*y*k-z*s,x*z*k+y*s,y*x*k+z*s,c+y*y*k,y*z*k-x*s,z*x*k-y*s,z*y*k+x*s,c+z*z*k];
}
// Los sectores de media hoja, de abajo hacia arriba una vez doblados: ángulo desde
// el centro, si es ala y qué pliegues lo mueven.
function avionSectores(ancho,alto){
  const q=AVION_QUILLA/AVION_GRADO,esquina=Math.atan(ancho/2/alto)/AVION_GRADO;
  const borde=g=>{const a=g*AVION_GRADO;return g<=esquina?[alto*Math.tan(a),alto]:[ancho/2,g>=90?0:ancho/2/Math.tan(a)];};
  // La marca de cada línea aparece con su pliegue: antes, la hoja está lisa.
  const marca=g=>g===45?0:g===22.5||g===67.5?1:2;
  return [[0,q,0,0,0],[q,22.5,1,0,0],[90-q,90,0,1,0],[67.5,90-q,1,1,0],[45,45+q,0,1,1],[45+q,67.5,1,1,1],[45-q,45,0,0,1],[22.5,45-q,1,0,1]]
    .map(([a,b,ala,uno,dos])=>({ala,uno,dos,marcas:[marca(a),marca(b)],puntos:[[0,0],borde(a),...(a<esquina&&esquina<b?[[ancho/2,alto]]:[]),borde(b)]}));
}
// Cómo queda cada sector con los pliegues en `d` (0 a 1 cada uno).
function avionMatriz(s,lado,d){
  const pliegue=(grado,cuanto)=>avionGiro(lado*Math.sin(grado),Math.cos(grado),0,-lado*cuanto*AVION_GRADO);
  let m=pliegue(0,d[2]*82);
  if(s.ala)m=avionPor(m,pliegue(AVION_QUILLA,-d[2]*74));
  if(s.dos)m=avionPor(m,pliegue(22.5*AVION_GRADO,d[1]*180));
  return s.uno?avionPor(m,pliegue(45*AVION_GRADO,d[0]*180)):m;
}
// Cualquier color CSS a [r,g,b], y dos mezclados.
function avionColor(css){
  const x=Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d');
  x.fillStyle='#888';x.fillStyle=css;x.fillRect(0,0,1,1);return [...x.getImageData(0,0,1,1).data].slice(0,3);
}
function avionMezcla(a,b,q){return a.map((v,i)=>v+(b[i]-v)*q);}
// Lo escrito, en el mismo lugar que tenía en la hoja.
function avionTexto(editor,ancho,alto,dpr){
  const c=document.createElement('canvas'),x=c.getContext('2d'),caja=editor.getBoundingClientRect();
  c.width=ancho*dpr;c.height=alto*dpr;x.scale(dpr,dpr);x.textBaseline='middle';
  const poner=(el,texto,partir)=>{
    const e=getComputedStyle(el),r=el.getBoundingClientRect(),paso=parseFloat(e.lineHeight)||parseFloat(e.fontSize)*1.3;
    x.font=`${e.fontWeight} ${e.fontSize} ${e.fontFamily}`;x.fillStyle=e.color;
    let y=r.top-caja.top+paso/2;const linea=t=>{x.fillText(t,r.left-caja.left,y);y+=paso;};
    for(const parrafo of texto.split('\n')){
      let actual='';
      if(partir)for(const palabra of parrafo.split(' ')){
        const junto=actual?actual+' '+palabra:palabra;
        if(actual&&x.measureText(junto).width>r.width){linea(actual);actual=palabra;}else actual=junto;
      }else actual=parrafo;
      linea(actual);
    }
  };
  const area=editor.querySelector('textarea'),nombre=editor.querySelector('label');
  if(nombre)poner(nombre,nombre.textContent,false);
  poner(area,area.value,true);
  return c;
}
// Anima el papel de `editor`, el elemento con el que calza abierto. Con `llega`
// entra volando y se desdobla ahí; sin eso, se dobla y espera a `salir`.
function avionDe(editor,{texto=null,llega=false,sigue=()=>true,alFin=()=>{}}={}){
  const lienzo=document.createElement('canvas'),x=lienzo.getContext?.('2d');
  if(!editor||!x||movimientoReducido())return null;
  const dpr=Math.min(2,window.devicePixelRatio||1),caja=editor.getBoundingClientRect(),W=innerWidth,H=innerHeight;
  const ancho=caja.width,alto=Math.max(caja.height,ancho*1.36),hoja=avionColor(getComputedStyle(editor).backgroundColor);
  // En oscuro la hoja se aclara al despegarse del fondo y sus bordes son claros.
  const oscuro=hoja[0]<110,borde=oscuro?'#fff':'#000',tinta=avionColor(getComputedStyle(editor).getPropertyValue('--tinta-ramo').trim()),letra=texto&&texto(ancho,alto,dpr);
  const caras=avionSectores(ancho,alto).flatMap(s=>[-1,1].map(lado=>({...s,lado})));
  const chica=Math.min(230/ancho,H*.42/alto),X=caja.left+ancho/2,Y=H*.46-alto*chica/2;
  let reloj=llega?AVION_LISTO:0,llegada=llega?0:AVION_LLEGADA,antes=0,sentido=llega?-1.25:1,vuelo=-1,vivo=true,crujido=0,avisar;
  const lista=new Promise(f=>{avisar=f;});
  // Con la pestaña escondida no hay cuadros: la carta no se queda esperando.
  setTimeout(avisar,AVION_LISTO+700);
  // Un toque apura la salida; a la llegada, tocar o bajar la deja puesta.
  const apurar=()=>{if(llega)return fin();if(vuelo<0&&sentido>0)reloj=Math.max(reloj,AVION_LISTO);avisar();};
  lienzo.className='carta-avion';lienzo.setAttribute('aria-hidden','true');lienzo.width=W*dpr;lienzo.height=H*dpr;
  document.body.appendChild(lienzo);
  document.addEventListener('pointerdown',apurar,{once:true});if(llega)document.addEventListener('scroll',apurar,{once:true,capture:true});
  const fin=()=>{if(!vivo)return;vivo=false;lienzo.remove();document.removeEventListener('pointerdown',apurar);document.removeEventListener('scroll',apurar,true);alFin();avisar();};
  const trazo=p=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();};
  function pintar(){
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,lienzo.width,lienzo.height);
    const abre=avionEntre(reloj,0,260),papel=oscuro?avionMezcla(hoja,[255,255,255],.13*abre):hoja,reves=avionMezcla(papel,tinta,oscuro?.5:.34),gira=avionEntre(reloj,640,300);
    let px=X,py=caja.top+(Y-caja.top)*abre,k=1+(chica-1)*abre,rumbo=gira*34,alabeo=0,cabeceo=gira*46;
    if(vuelo>=0){
      // Toma impulso hacia atrás y sale por arriba a la derecha, alejándose.
      const u=vuelo/AVION_VUELO,atras=Math.sin(Math.min(1,u/.3)*Math.PI)*16,v=Math.pow(Math.max(0,(u-.16)/.84),1.9);
      px+=(W-X+ancho*chica)*v-atras*.6;py+=atras-(Y+alto*chica)*(1.15*v-.22*Math.sin(v*Math.PI));
      k*=1-.5*v;alabeo=-30*Math.sin(Math.min(1,v*1.4)*Math.PI);rumbo+=14*Math.sin(v*Math.PI);cabeceo+=10*v;
    }else if(llegada<AVION_LLEGADA){
      // Entra por la izquierda, desde abajo, frenando hasta quedar en el aire.
      const v=Math.pow(1-llegada/AVION_LLEGADA,2.4);
      px-=(X+ancho*chica)*v;py+=H*(.3*v-.1*Math.sin(v*Math.PI));k*=1-.4*v;alabeo=26*v;rumbo+=16*v;
    }else if(reloj>AVION_LISTO)py+=Math.sin((reloj-AVION_LISTO)/420)*5;
    if(!reloj||abre<1&&reloj<AVION_PLIEGUES[0][0]){
      const largo=caja.height+(alto-caja.height)*abre;
      x.setTransform(dpr*k,0,0,dpr*k,dpr*(px-ancho/2*k),dpr*py);
      x.beginPath();if(x.roundRect)x.roundRect(0,0,ancho,largo,14*(1-abre)+2);else x.rect(0,0,ancho,largo);
      x.fillStyle=`rgb(${papel})`;x.fill();x.save();x.clip();if(letra)x.drawImage(letra,0,0,ancho,alto);x.restore();return;
    }
    const vista=avionPor(avionPor(avionGiro(0,0,1,rumbo*AVION_GRADO),avionGiro(1,0,0,-cabeceo*AVION_GRADO)),avionGiro(0,1,0,alabeo*AVION_GRADO));
    // El centro de giro es el medio del avión, no la punta.
    const medio=alto*.5,mx=vista[1]*medio,my=vista[4]*medio;
    const partes=caras.map((c,orden)=>{
      const d=AVION_PLIEGUES.map(([t,dura],i)=>avionEntre(reloj-(c.lado>0&&i<2?45:0),t,dura)),m=avionPor(vista,avionMatriz(c,c.lado,d));
      const n=c.puntos.length;let z=0;for(const [a,b] of c.puntos)z+=(m[6]*a*c.lado+m[7]*b)/n;
      // Las capas pegadas van en su orden de papel; al revés si se miran por debajo.
      const base=avionPor(vista,avionMatriz({ala:c.ala},c.lado,d)),capa=(d[1]<.5&&c.dos?(c.uno?4:-6):0)+(orden>>1);
      let zg=0;if(d[2]>0)zg=(base[6]*c.lado*ancho*(c.ala?.22:.05)+base[7]*alto*.7)*d[2];
      return {c,m,d,zg:Math.round(zg),capa:base[8]<0?-capa:capa};
    }).sort((a,b)=>a.zg-b.zg||a.capa-b.capa);
    for(const {c,m,d} of partes){
      const frente=m[8]>=0,s=frente?1:-1,luz=s*(-.34*m[2]-.48*m[5]+.81*m[8])-.81,p=c.puntos.map(([a,b])=>[a*c.lado,b]);
      x.setTransform(dpr*k*m[0],dpr*k*m[3],dpr*k*m[1],dpr*k*m[4],dpr*(px-mx*k),dpr*(py+(medio-my)*k));
      const color=avionMezcla(frente?papel:reves,luz<0?[0,0,0]:[255,255,255],Math.min(.34,Math.abs(luz)*(luz<0?.42:.3)));
      // El trazo del mismo color tapa la rendija entre dos sectores vecinos.
      trazo(p);x.fillStyle=x.strokeStyle=`rgb(${color})`;x.lineWidth=1.4/k;x.fill();x.stroke();
      if(frente&&letra){x.save();x.clip();x.drawImage(letra,-ancho/2,0,ancho,alto);x.restore();}
      x.strokeStyle=borde;x.lineWidth=.7/k;
      const raya=(q,de,a)=>{if(q<=0)return;x.globalAlpha=.16*q;x.beginPath();x.moveTo(...de);for(const v of a)x.lineTo(...v);x.stroke();};
      raya(d[c.marcas[0]],p[0],[p[1]]);raya(d[c.marcas[1]],p[0],[p.at(-1)]);raya(1,p[1],p.slice(2));x.globalAlpha=1;
    }
  }
  function cuadro(ahora){
    if(!vivo)return;
    const paso=antes?Math.min(40,ahora-antes):0;antes=ahora;
    if(vuelo>=0){vuelo+=paso;if(vuelo>=AVION_VUELO)return fin();}
    else{
      if(!editor.isConnected||!sigue())return fin();
      if(llegada<AVION_LLEGADA)llegada+=paso;else reloj+=paso*sentido;
      if(sentido<0&&reloj<=0)return fin();
      const pliegue=AVION_PLIEGUES[crujido];
      if(sentido>0&&pliegue&&reloj>=pliegue[0]+pliegue[1]*.8){crujido++;vibrar('suave');}
      if(sentido>0&&reloj>=AVION_LISTO)avisar();
    }
    pintar();requestAnimationFrame(cuadro);
  }
  pintar();requestAnimationFrame(cuadro);
  return {lista,
    salir(){if(vivo&&vuelo<0){reloj=AVION_LISTO;vuelo=0;vibrar('levantar');}},
    volver(){if(vivo&&vuelo<0){reloj=Math.min(reloj,AVION_LISTO);sentido=-2.2;}}};
}
// La carta que se manda. Cancelar o cerrar la hoja a medio doblar se lleva el papel.
// null con movimiento reducido. `lista` avisa cuando ya está doblada; `salir()` la
// hace volar y `volver()` la desdobla.
function cartaAvion(form){
  if(movimientoReducido())return null;
  const editor=form.querySelector('.carta-editor'),modal=document.getElementById('modal');
  document.activeElement?.blur?.();
  const avion=avionDe(editor,{texto:(...a)=>avionTexto(editor,...a),sigue:()=>modal.classList.contains('open'),alFin:()=>form.classList.remove('carta-doblando')});
  if(avion)form.classList.add('carta-doblando');
  return avion;
}
// La carta que llega: la primera vez que se ve su sobre entra volando y se abre ahí.
// Mientras tanto el sobre ya se puede tocar; lo escrito no se muestra.
const CARTA_ATERRIZO='gh_carta_aterrizo_v1';
function cartaAterriza(sobre,id){
  if(!sobre||movimientoReducido()||typeof IntersectionObserver!=='function')return;
  let vistas;try{vistas=JSON.parse(localStorage.getItem(CARTA_ATERRIZO)||'[]');if(!Array.isArray(vistas)||vistas.includes(id))return;}catch(e){return;}
  const lista=()=>!document.hidden&&!_navEnCurso&&document.getElementById('screen-ramo')?.classList.contains('active')&&!document.getElementById('modal')?.classList.contains('open');
  let espera=0;sobre.classList.add('carta-por-llegar');
  const ojo=new IntersectionObserver(([v])=>{clearTimeout(espera);if(v.isIntersecting)espera=setTimeout(llegar,320);},{threshold:.9});
  const llegar=()=>{
    if(!sobre.isConnected)return ojo.disconnect();
    if(!lista()){espera=setTimeout(llegar,320);return;}
    ojo.disconnect();
    try{localStorage.setItem(CARTA_ATERRIZO,JSON.stringify([...vistas,id].slice(-20)));}catch(e){}
    const poner=()=>{sobre.classList.remove('carta-por-llegar');sobre.classList.add('carta-llego');};
    if(avionDe(sobre,{llega:true,sigue:lista,alFin:poner}))vibrar('suave');else poner();
  };
  ojo.observe(sobre);
}
