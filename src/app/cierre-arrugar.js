// Cerrar el semestre desde Inicio (Lucas, 2026-12-15): la página vieja se
// arruga y cae al basurero de la landing; una mano trae la nueva de lado. Solo
// anima: el semestre ya se archivó. Sin animación con «Reducir movimiento».
const CIERRE_TACHO_SVG='<svg viewBox="0 0 100 124" width="100%" style="display:block;overflow:visible"><ellipse cx="50" cy="16" rx="42" ry="9" fill="#4b525d"/><path d="M8 16l7 92q35 12 70 0l7-92q-42 18-84 0z" fill="#9aa1ab"/><path d="M26 30l4 74M42 33l2 76M58 33l-2 76M74 30l-4 74" stroke="#7d8591" stroke-width="4"/><path d="M14.4 100q35.6 12 71.2 0l-.6 8q-35 12-70 0z" fill="#c3c8cf"/><ellipse cx="50" cy="16" rx="42" ry="9" fill="none" stroke="#d3d7dc" stroke-width="3"/></svg>';
const CIERRE_MANO_SVG='<svg viewBox="0 0 200 300" width="100%" style="display:block;overflow:visible"><path d="M62 0h84v96c0 12-18 18-42 18s-42-6-42-18z" fill="#0d7a6b"/><g fill="#eab590" stroke="#c48a66" stroke-width="2.4"><rect x="76" y="196" width="19" height="100" rx="9.5"/><rect x="96" y="200" width="19" height="100" rx="9.5"/><rect x="116" y="198" width="19" height="100" rx="9.5"/><rect x="134" y="192" width="17" height="96" rx="8.5"/><path d="M70 110c-8 30-6 70 4 104 6 18 58 22 68 0 10-28 10-74 2-104z" fill="#f0c19c"/></g><rect x="58" y="88" width="92" height="28" rx="13" fill="#095c51"/></svg>';
function cierreAnimable(){
  try{
    if(typeof movimientoReducido==='function'&&movimientoReducido())return false;
    const p=document.getElementById('screen-home');
    return !!(p&&typeof p.animate==='function'&&!p.hidden&&(typeof currentTab==='undefined'||currentTab==='home')&&p.getClientRects().length);
  }catch(e){return false;}
}
// Copia quieta de Inicio antes de vaciarlo (la capa es inerte y va al final:
// getElementById sigue encontrando la página real).
function fotoPaginaCierre(){
  if(!cierreAnimable())return null;
  try{
    const p=document.getElementById('screen-home'),r=p.getBoundingClientRect(),copia=p.cloneNode(true);
    copia.querySelectorAll('input,button,a,select,textarea').forEach(x=>x.setAttribute('tabindex','-1'));
    const fondo=getComputedStyle(document.body).backgroundColor||'#fff';
    Object.assign(copia.style,{display:'flex',position:'absolute',left:r.left+'px',top:r.top+'px',width:r.width+'px',margin:'0',background:fondo,animation:'none'});
    return {copia,fondo,W:window.innerWidth,H:window.innerHeight};
  }catch(e){return null;}
}
function capaCierre(estilos){
  const d=document.createElement('div');d.setAttribute('aria-hidden','true');d.inert=true;
  Object.assign(d.style,{position:'fixed',pointerEvents:'none',zIndex:'2147483000'},estilos);
  document.body.appendChild(d);return d;
}
// Como en la landing: triángulos con vértices corridos al azar que se doblan y se juntan.
function trozosArrugaCierre(hoja,f,DUR){
  const C=3,F=4,V=[],tris=[],az=()=>Math.random()-.5;
  for(let y=0;y<=F;y++){V[y]=[];for(let x=0;x<=C;x++){const b=x===0||y===0||x===C||y===F;V[y][x]=[x/C*100+(b?0:az()*18),y/F*100+(b?0:az()*14)];}}
  for(let y=0;y<F;y++)for(let x=0;x<C;x++){const a=V[y][x],b=V[y][x+1],e=V[y+1][x],g=V[y+1][x+1];if((x+y)%2)tris.push([a,b,g],[a,g,e]);else tris.push([a,b,e],[b,g,e]);}
  tris.forEach(t=>{
    const h=document.createElement('div'),px=(t[0][0]+t[1][0]+t[2][0])/3,py=(t[0][1]+t[1][1]+t[2][1])/3;
    Object.assign(h.style,{position:'absolute',inset:'0',overflow:'hidden',background:f.fondo,transformOrigin:px+'% '+py+'%',clipPath:'polygon('+t.map(q=>q[0].toFixed(1)+'% '+q[1].toFixed(1)+'%').join(',')+')'});
    h.appendChild(f.copia.cloneNode(true));hoja.appendChild(h);
    const dx=(50-px)/100*f.W,dy=(50-py)/100*f.H,ang=Math.random()*Math.PI,eje=Math.cos(ang).toFixed(2)+','+Math.sin(ang).toFixed(2)+',0,';
    const A=(35+Math.random()*80)*(az()<0?-1:1),l=(.7+Math.random()*.45).toFixed(2),z=(az()*40).toFixed(0),j=.62+Math.random()*.16;
    const k=(m,a,s,luz,o)=>({transform:`translate3d(${dx*m}px,${dy*m}px,${z}px) rotate3d(${eje}${A*a}deg) scale(${s})`,filter:`brightness(${luz})`,offset:o});
    h.animate([{transform:'none',filter:'brightness(1)'},k(.25,.35,1,1,.35),k(.6,.75,.88,l,.7),k(j,1,.8,l,1)],{duration:DUR,easing:'ease-in',fill:'forwards'});
  });
}
async function animarCierrePagina(f){
  if(!f)return;
  const pagina=document.getElementById('screen-home'),capas=[],W=f.W,H=f.H;
  try{
    const escondida=pagina.animate([{opacity:0},{opacity:0}],{duration:1,fill:'forwards'});
    const hoja=capaCierre({inset:'0',perspective:'900px'}),bajo=Math.min(H-240,H*.7),an=Math.min(96,W*.24);capas.push(hoja);
    trozosArrugaCierre(hoja,f,620);
    const tacho=capaCierre({left:(W/2-an/2)+'px',top:bajo+'px',width:an+'px',filter:'drop-shadow(0 14px 16px rgba(0,0,0,.3))'});capas.push(tacho);
    tacho.innerHTML=CIERRE_TACHO_SVG;
    tacho.animate([{opacity:0,transform:'translateY(40px) scale(.85)'},{opacity:1,transform:'none'}],{duration:340,delay:260,fill:'backwards'});
    await hoja.animate([{transform:'none'},{transform:'scale(.4) rotate(8deg)'}],{duration:620,easing:'ease-in',fill:'forwards'}).finished;
    // La bola vuela en arco y entra.
    const dy=bajo+an*.15-H/2;
    await hoja.animate([{transform:'scale(.4) rotate(8deg)'},{transform:`translate(0,${Math.min(dy,0)-140}px) scale(.3) rotate(200deg)`,offset:.45},
      {transform:`translate(0,${dy-6}px) scale(.16) rotate(380deg)`,opacity:1,offset:.9},{transform:`translate(0,${dy+18}px) scale(.13) rotate(400deg)`,opacity:0}],
      {duration:760,easing:'cubic-bezier(.45,0,.55,1)',fill:'forwards'}).finished;
    await tacho.animate([{transform:'none'},{transform:'translateY(3px) scale(1.06,.93)'},{transform:'none'}],{duration:240}).finished;
    hoja.remove();
    tacho.animate([{opacity:1},{opacity:0,transform:'translateY(30px) scale(.88)'}],{duration:320,fill:'forwards'});
    // La mano trae la página nueva agarrada del borde y la suelta con un tirón.
    const mh=Math.min(170,W*.42),mw=mh*1.5;
    const mano=capaCierre({top:(H*.45-mh/2)+'px',left:(-mh*.32)+'px',width:mw+'px',height:mh+'px'});capas.push(mano);
    mano.innerHTML=`<div style="position:absolute;left:${(mw-mh)/2}px;top:${(mh-mw)/2}px;width:${mh}px;transform:rotate(90deg)">${CIERRE_MANO_SVG}</div>`;
    escondida.cancel();
    const o={duration:1050,easing:'cubic-bezier(.25,.7,.3,1)'};
    await Promise.all([pagina.animate([{transform:`translateX(${W}px)`},{transform:'translateX(-14px)',offset:.72},{transform:'none'}],o).finished,
      mano.animate([{transform:`translateX(${W}px)`},{transform:'translateX(-14px) rotate(-3deg)',opacity:1,offset:.72},{transform:`translateX(${-mw}px) rotate(-16deg)`,opacity:0}],{...o,fill:'forwards'}).finished]);
  }catch(e){}
  finally{
    capas.forEach(c=>c.remove());
    try{pagina.getAnimations().forEach(a=>a.cancel());}catch(e){}
  }
}
