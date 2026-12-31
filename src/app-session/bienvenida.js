// ─── BIENVENIDA DE LA APP ───────────────────────────────────────────────────
// Paseo de cuatro pantallas que ve una sola vez quien abre la app nativa sin
// haber entrado nunca desde ese teléfono. Va encima del login y se cierra con
// «Saltar», «Crear cuenta» o «Ya tengo cuenta»; las tres dejan el login listo.
// HIG (Onboarding): breve, entretenido, opcional y no vuelve a aparecer.
// La marca va en su propia clave de localStorage, no en gradehub_v1: es del
// dispositivo, no de la cuenta, y tiene que existir antes de iniciar sesión.
const CLAVE_BIENVENIDA='gradehub_bienvenida_vista';
const PASOS_BIENVENIDA=[
  {titulo:'Sabe qué nota necesitas. Antes de la prueba.',texto:'Un paseo de 20 segundos por lo que hace GradeHub.'},
  {titulo:'Tus ramos ya traen su programa',texto:'Busca tu ramo y llega con las evaluaciones y ponderaciones del programa oficial.'},
  {titulo:'Anota una nota y mira cuánto te falta',texto:'Cada nota mueve tu promedio y lo que necesitas. El color te dice cómo vas.'},
  {titulo:'Todo tu semestre en un solo lugar',texto:'Crea tu cuenta, elige tu universidad y listo.'}
];
function bienvenidaVista(){try{return localStorage.getItem(CLAVE_BIENVENIDA)==='1';}catch(e){return true;}}
function debeMostrarBienvenida(){
  if(typeof enAppNativa!=='function'||!enAppNativa())return false;
  if(bienvenidaVista()||document.getElementById('bienvenida'))return false;
  // Quien ya entró desde este teléfono, llega como profesor o viene a
  // recuperar su clave va directo a lo suyo.
  if(typeof ultimoMetodoLogin==='function'&&ultimoMetodoLogin())return false;
  if(typeof entradaProfesor==='function'&&entradaProfesor())return false;
  if(enRecuperacion)return false;
  return true;
}
// Las escenas son dibujos de ejemplo (mismos números que la landing), no datos
// de nadie. Cuadran: 5,5·30% + 3,2·10% = 4,9 con 40% evaluado; faltan 3,4 en
// el 60% restante. Con un 5,8 en el Control 2 (10%) quedan 5,1 y faltan 2,9.
function escenaBienvenida(n){
  const ficha=`<div class="bv-tarjeta bv-sube" style="--d:.15s"><div class="bv-ramo">Introducción a la Microeconomía</div><div class="bv-sub">MIC1505 · 40% evaluado</div>
    <div class="bv-prom"><b>4,9</b><span class="bv-pill bv-pop" style="--d:.9s">Necesitas 3,4 en lo que queda para aprobar</span></div>
    <div class="bv-barra"><i></i></div></div>`;
  if(n===0)return `<div class="bv-col bv-centro"><img class="bv-logo bv-sube" src="${srcLogoBienvenida()}" alt="" width="84" height="84">${ficha}</div>`;
  if(n===1){
    const filas=[['Solemne','30%'],['Control 1','10%'],['Control 2','10%'],['Tareas','10%'],['Examen','40%']]
      .map((f,i)=>`<div class="bv-fila bv-entra" style="--d:${(0.45+i*0.09).toFixed(2)}s"><span>${f[0]}</span><b>${f[1]}</b></div>`).join('');
    return `<div class="bv-col"><div class="bv-busca bv-sube"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span>Microeco</span><i></i></div>
      <div class="bv-tarjeta bv-sube" style="--d:.25s"><div class="bv-cab"><div><div class="bv-ramo">Introducción a la Microeconomía</div><div class="bv-sub">MIC1505</div></div><span class="bv-sello">Programa oficial</span></div>${filas}</div></div>`;
  }
  if(n===2)return `<div class="bv-col bv-centro">
    <div class="bv-anillo bv-sube"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="bv-arco" cx="60" cy="60" r="52"/></svg>
      <div><small>Necesitas</small><div class="bv-cambia"><span class="bv-viejo">3,4</span><span class="bv-nuevo">2,9</span></div><small>en lo que queda</small></div></div>
    <div class="bv-tarjeta bv-nota bv-sube" style="--d:.3s"><span>Control 2 <em>· 10%</em></span><b>5,8</b></div>
    <div class="bv-semaforo bv-sube" style="--d:.5s"><span class="bv-ok">Aprobado · 5,1</span><span class="bv-borde">Al borde</span><span class="bv-mal">Reprobado</span></div></div>`;
  const piezas=[
    ['Canvas','Tus notas llegan solas','+ 5,8','M4 6h16M4 12h16M4 18h10'],
    ['Agenda','Pruebas y entregas a la vista','Jue 19','M5 5h14v15H5zM5 10h14M9 3v4M15 3v4'],
    ['Amigos','Ventanas libres en común','13:00','M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 010 6M18 15c2 .5 3 2.5 3 5'],
    ['Tu malla','Cómo vas en la carrera','3er año','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z']
  ];
  return `<div class="bv-grilla">${piezas.map((p,i)=>`<div class="bv-tarjeta bv-pieza bv-sube" style="--d:${0.05+i*0.1}s">
    <div class="bv-cab"><span class="bv-icono"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p[3]}"/></svg></span><span class="bv-chip bv-pop" style="--d:${0.7+i*0.15}s">${p[2]}</span></div>
    <div><b>${p[0]}</b><small>${p[1]}</small></div></div>`).join('')}</div>`;
}
function srcLogoBienvenida(){
  const img=document.querySelector('#screen-auth .ob-icon-logo img');
  return img&&img.getAttribute('src')||'logo.svg';
}
function mostrarBienvenida(){
  if(!debeMostrarBienvenida())return;
  const capa=document.createElement('div');
  capa.id='bienvenida';
  capa.setAttribute('role','dialog');
  capa.setAttribute('aria-modal','true');
  capa.setAttribute('aria-label','Bienvenida a GradeHub');
  capa.innerHTML=`<div class="bv-arriba">
      <button type="button" class="bv-atras" data-bv="atras" aria-label="Atrás"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <div class="bv-avance" role="progressbar" aria-label="Paseo" aria-valuemin="1" aria-valuemax="4">${PASOS_BIENVENIDA.map(()=>'<span><i></i></span>').join('')}</div>
      <button type="button" class="bv-saltar" data-bv="saltar">Saltar</button>
    </div>
    <div class="bv-escena"></div>
    <div class="bv-textos" aria-live="polite"></div>
    <div class="bv-abajo">
      <button type="button" class="bv-principal" data-bv="siguiente">Siguiente</button>
      <button type="button" class="bv-cuenta" data-bv="entrar">Ya tengo cuenta</button>
    </div>`;
  document.body.appendChild(capa);
  // El login de atrás no se alcanza con VoiceOver ni con Tab mientras tanto.
  const fondo=[...document.body.children].filter(h=>h!==capa&&!h.inert&&!/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(h.tagName));
  fondo.forEach(h=>{h.inert=true;});
  let paso=0,x0=null;
  const pintar=()=>{
    capa.dataset.paso=String(paso);
    capa.querySelector('.bv-escena').innerHTML=escenaBienvenida(paso);
    const t=PASOS_BIENVENIDA[paso];
    capa.querySelector('.bv-textos').innerHTML=`<h1 class="bv-sube" tabindex="-1">${t.titulo}</h1><p class="bv-sube" style="--d:.1s">${t.texto}</p>`;
    capa.querySelectorAll('.bv-avance span').forEach((s,i)=>{s.classList.toggle('hecho',i<paso);s.classList.toggle('actual',i===paso);});
    capa.querySelector('.bv-avance').setAttribute('aria-valuenow',String(paso+1));
    capa.querySelector('.bv-principal').textContent=paso<3?'Siguiente':'Crear cuenta';
  };
  const ir=n=>{if(n<0||n>3||n===paso)return;paso=n;pintar();const h=capa.querySelector('.bv-textos h1');if(h)h.focus({preventScroll:true});};
  const cerrar=como=>{
    try{localStorage.setItem(CLAVE_BIENVENIDA,'1');}catch(e){}
    try{if(typeof track==='function')track('bienvenida_fin',{como,paso:paso+1});}catch(e){}
    fondo.forEach(h=>{h.inert=false;});
    // Se desvanece sobre el login en vez de cortarse de golpe.
    capa.classList.add('bv-sale');
    if(typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(()=>capa.remove(),240);
    else capa.remove();
    if(typeof ponerModoAuth==='function')ponerModoAuth(como==='entrar'?'login':'signup');
  };
  capa.addEventListener('click',e=>{
    const b=e.target.closest('[data-bv]');if(!b)return;
    const a=b.dataset.bv;
    if(a==='atras')ir(paso-1);
    else if(a==='saltar')cerrar('saltar');
    else if(a==='entrar')cerrar('entrar');
    else if(paso<3)ir(paso+1);
    else cerrar('crear');
  });
  // Deslizar como en un paseo nativo; un toque corto sigue siendo un clic.
  capa.addEventListener('pointerdown',e=>{x0=e.clientX;});
  capa.addEventListener('pointerup',e=>{
    if(x0===null)return;const dx=e.clientX-x0;x0=null;
    if(dx<-50)ir(paso+1);else if(dx>50)ir(paso-1);
  });
  capa.addEventListener('pointercancel',()=>{x0=null;});
  pintar();
  // El foco parte en el título, igual que al avanzar: en el botón se veía un anillo
  // apenas se abría la app, como si algo ya estuviera elegido.
  const titulo=capa.querySelector('.bv-textos h1');if(titulo)titulo.focus({preventScroll:true});
}
