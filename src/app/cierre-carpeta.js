// Cerrar el semestre desde Inicio (Lucas, 2026-12-15): la página vieja se
// achica, entra a una carpeta con la etiqueta del semestre, la carpeta se
// cierra y vuela a Perfil (donde quedan los semestres pasados). La página
// nueva sube detrás como hoja limpia. Solo anima: el semestre ya se archivó.
// Sin animación con «Reducir movimiento».
function cierreAnimable(){
  try{
    if(typeof movimientoReducido==='function'&&movimientoReducido())return false;
    const p=document.getElementById('screen-home');
    return !!(p&&typeof p.animate==='function'&&!p.hidden&&(typeof currentTab==='undefined'||currentTab==='home')&&p.getClientRects().length);
  }catch(e){return false;}
}
// Copia quieta de Inicio antes de vaciarlo (la capa es inerte y va al final:
// getElementById sigue encontrando la página real).
function fotoPaginaCierre(label){
  if(!cierreAnimable())return null;
  try{
    const p=document.getElementById('screen-home'),r=p.getBoundingClientRect(),copia=p.cloneNode(true);
    copia.querySelectorAll('input,button,a,select,textarea').forEach(x=>x.setAttribute('tabindex','-1'));
    const fondo=getComputedStyle(document.body).backgroundColor||'#fff';
    Object.assign(copia.style,{display:'flex',position:'absolute',left:r.left+'px',top:r.top+'px',width:r.width+'px',margin:'0',animation:'none'});
    const colores=(typeof S!=='undefined'&&Array.isArray(S.ramos)?S.ramos:[]).map(r=>r&&r.color).filter(Boolean).slice(0,4);
    return {copia,fondo,colores,label:String(label||''),W:window.innerWidth,H:window.innerHeight};
  }catch(e){return null;}
}
function capaCierre(estilos,padre){
  const d=document.createElement('div');
  if(!padre){d.setAttribute('aria-hidden','true');d.inert=true;}
  Object.assign(d.style,{position:padre?'absolute':'fixed',pointerEvents:'none'},padre?{}:{zIndex:'2147483000'},estilos);
  (padre||document.body).appendChild(d);return d;
}
const CIERRE_KRAFT='linear-gradient(180deg,#f2cf86,#e2b25c)',CIERRE_KRAFT_ATRAS='linear-gradient(180deg,#d9a54d,#c48d36)';
async function animarCierrePagina(f){
  if(!f)return;
  const pagina=document.getElementById('screen-home'),W=f.W,H=f.H,raiz=capaCierre({inset:'0',perspective:'1100px'});
  const ani=(el,k,o)=>el.animate(k,Object.assign({fill:'forwards',easing:'cubic-bezier(.2,.8,.2,1)'},o));
  try{
    // Medidas: carpeta apaisada al centro; la hoja entra al 84 % de su ancho.
    const fw=Math.min(260,W*.64),fh=fw*.8,s=fw*.84/W,pw=W*s,ph=H*s,tab=fh*.16;
    const cl=(W-fw)/2,ct=Math.min(Math.max(H*.48,ph-fh*.1+tab+40),H-fh-24);
    const velo=capaCierre({inset:'0',background:'rgba(8,14,22,.28)'},raiz);
    const carpeta=capaCierre({left:cl+'px',top:ct+'px',width:fw+'px',height:fh+'px',transformStyle:'preserve-3d',filter:'drop-shadow(0 18px 22px rgba(0,0,0,.28))'},raiz);
    const atras=capaCierre({inset:'0',borderRadius:'6px 14px 14px 14px',background:CIERRE_KRAFT_ATRAS},carpeta);
    const pest=capaCierre({left:'0',top:(-tab+1)+'px',height:tab+'px',padding:'0 14px',borderRadius:'10px 12px 0 0',background:CIERRE_KRAFT_ATRAS,
      color:'#4a3110',font:'700 '+Math.round(tab*.5)+'px/'+tab+'px var(--font-ui)',fontVariantNumeric:'tabular-nums',whiteSpace:'nowrap'},carpeta);
    pest.textContent=f.label;
    // El bolsillo recorta la hoja por abajo (no por los lados ni arriba).
    const bolsillo=capaCierre({left:'-4000px',right:'-4000px',top:'-4000px',bottom:fh*.04+'px',overflow:'hidden'},carpeta);
    // Hojas de colores de los ramos asomando: lo que ya va adentro.
    (f.colores||[]).forEach((c,i,a)=>capaCierre({left:(4000+fw*(.05+i*.05))+'px',width:(fw*.8)+'px',top:(4000+fh*.14-24+i*6)+'px',height:fh*.8+'px',
      borderRadius:'8px',background:'#fbfaf7',borderTop:'5px solid '+c,transform:'rotate('+((i%2?1:-1)*(1+i*.4))+'deg)'},bolsillo));
    const hoja=capaCierre({left:(4000-cl)+'px',top:(4000-ct)+'px',width:W+'px',height:H+'px',overflow:'hidden',background:f.fondo,transformOrigin:'0 0',
      boxShadow:'0 10px 30px rgba(0,0,0,.25)'},bolsillo);
    f.copia.style.left='0';f.copia.style.top='0';hoja.appendChild(f.copia);
    const frente=capaCierre({left:'0',right:'0',bottom:'0',height:(fh*.86)+'px',borderRadius:'12px 12px 14px 14px',background:CIERRE_KRAFT,
      transformOrigin:'50% 100%',boxShadow:'inset 0 1px 0 rgba(255,255,255,.55)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'6px',
      color:'#4a3110',font:'800 '+Math.round(fw*.13)+'px/1 var(--font-ui)',fontVariantNumeric:'tabular-nums'},carpeta);
    frente.innerHTML='<span></span><span style="font-size:.38em;font-weight:700;opacity:0">✓ Guardado</span>';
    frente.firstChild.textContent=f.label;
    const sello=frente.lastChild;
    // La página real (vacía) espera abajo, un poco hundida, como la hoja siguiente del montón.
    const pv=ani(pagina,[{opacity:0,transform:'translateY(28px) scale(.96)'},{opacity:0,transform:'translateY(28px) scale(.96)'}],{duration:1});
    ani(velo,[{opacity:0},{opacity:1}],{duration:380});
    const abierta='rotateX(-34deg)';
    ani(carpeta,[{opacity:0,transform:'translateY(70px) scale(.9)'},{opacity:1,transform:'none'}],{duration:460,delay:120,fill:'backwards'});
    ani(frente,[{transform:'rotateX(-8deg)'},{transform:abierta}],{duration:420,delay:200});
    const tx=cl+(fw-pw)/2,yArriba=ct+tab*.2-ph+fh*.12,yDentro=ct+fh*.14-10;
    const E=(x,y,k,r)=>({transform:`translate(${x}px,${y}px) scale(${k}) rotate(${r}deg)`});
    // 1) La hoja se achica sobre la carpeta (con las esquinas redondeadas).
    hoja.style.borderRadius=(14/s)+'px';
    await ani(hoja,[E(0,0,1,0),E(tx,yArriba,s,-2)],{duration:620,easing:'cubic-bezier(.55,0,.25,1)'}).finished;
    // La página nueva empieza a subir mientras la vieja entra.
    pv.cancel();
    ani(pagina,[{opacity:0,transform:'translateY(28px) scale(.96)'},{opacity:1,transform:'none'}],{duration:700,delay:160,fill:'none',easing:'cubic-bezier(.2,.7,.2,1)'});
    // 2) Entra al bolsillo con un pequeño rebote.
    await ani(hoja,[E(tx,yArriba,s,-2),{transform:`translate(${tx}px,${yDentro+8}px) scale(${s}) rotate(0deg)`,offset:.78},E(tx,yDentro,s,0)],{duration:460,easing:'cubic-bezier(.5,0,.4,1)'}).finished;
    // 3) Se cierra el frente, la carpeta se asienta y aparece «Guardado».
    await ani(frente,[{transform:abierta},{transform:'rotateX(4deg)',offset:.75},{transform:'rotateX(0deg)'}],{duration:340,easing:'cubic-bezier(.4,0,.2,1)'}).finished;
    ani(carpeta,[{transform:'none'},{transform:'translateY(3px) scale(1.03,.96)'},{transform:'none'}],{duration:240,fill:'none'});
    await ani(sello,[{opacity:0,transform:'translateY(4px)'},{opacity:.85,transform:'none'}],{duration:260}).finished;
    await new Promise(r=>setTimeout(r,420));
    // 4) Vuela a Perfil, donde queda en «Semestres pasados».
    const nav=document.getElementById('nav-perfil'),nr=nav&&nav.getClientRects().length?nav.getBoundingClientRect():null;
    const dx=nr?nr.left+nr.width/2-(cl+fw/2):0,dy=nr?nr.top+nr.height/2-(ct+fh/2):H*.4;
    ani(velo,[{opacity:1},{opacity:0}],{duration:520});
    await ani(carpeta,[{transform:'none',opacity:1},{transform:`translate(${dx*.35}px,${dy*.25-40}px) scale(.62) rotate(-4deg)`,opacity:1,offset:.4},
      {transform:`translate(${dx}px,${dy}px) scale(.12) rotate(-10deg)`,opacity:.2}],{duration:620,easing:'cubic-bezier(.5,0,.6,1)'}).finished;
    if(nav&&nr)nav.animate([{transform:'none'},{transform:'scale(1.22)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.3,1.6,.5,1)'});
  }catch(e){}
  finally{
    raiz.remove();
    try{pagina.getAnimations().forEach(a=>a.cancel());}catch(e){}
  }
}
