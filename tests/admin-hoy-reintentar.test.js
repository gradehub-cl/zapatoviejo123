// Admin › Hoy y Crecimiento: si una carga falla, su sección ofrece Reintentar y
// repite solo esa consulta. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
// DOM mínimo: arma nodos desde el HTML y respeta hidden, disabled e isConnected.
class Nodo{
  constructor(tag='div',attrs={},parent=null){this.tag=tag;this.attrs=attrs;this.parent=parent;this.children=[];this.html='';this.textContent='';this.hidden='hidden'in attrs;this.disabled=false;this.dataset={};
    for(const[k,v]of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;}
  get isConnected(){return this.raiz||!!this.parent&&this.parent.children.includes(this)&&this.parent.isConnected;}
  matches(s){const a=s.match(/^\[([\w-]+)(?:="([^"]*)")?\]$/);return a?a[1]in this.attrs&&(a[2]===undefined||this.attrs[a[1]]===a[2]):s[0]==='#'?this.attrs.id===s.slice(1):s[0]==='.'?(this.attrs.class||'').split(' ').includes(s.slice(1)):this.tag===s;}
  querySelectorAll(s){const [p,...r]=s.split(' ');const n=this.children.flatMap(c=>[...(c.matches(p)?[c]:[]),...c.querySelectorAll(p)]);return r.length?n.flatMap(x=>x.querySelectorAll(r.join(' '))):n;}
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(){}
  remove(){this.parent.children=this.parent.children.filter(c=>c!==this);}
  click(){if(!this.disabled&&this.onclick)this.onclick();}
  set innerHTML(html){this.children=[];this.html=html;let p=this;
    for(const m of html.matchAll(/<(\/?)([\w-]+)([^>]*)>/g)){
      if(m[1]){if(p!==this)p=p.parent;continue;}
      const attrs={};for(const a of m[3].matchAll(/([\w-]+)(?:="([^"]*)")?/g))attrs[a[1]]=a[2]??'';
      const n=new Nodo(m[2],attrs,p);p.children.push(n);if(!['input','br'].includes(n.tag))p=n;
    }}
  get innerHTML(){return this.html;}
  get todo(){return this.html+this.children.map(c=>c.todo).join('');}
}
const estado=leer('src/app/estado-y-notas.js'),a=estado.indexOf('function falloCargaHTML'),b=estado.indexOf('\n}\n',estado.indexOf('function pintarFalloCarga'))+3;
const RED={error:{code:'',message:'Load failed'}},SIN_SQL={error:{code:'PGRST202'}},LANZA=new Error('red caída');
const esperar=()=>new Promise(r=>setImmediate(r));
function montar(){
  const llamadas=[],respuestas={};
  const ctx={console,Intl,navigator:{onLine:true},esc:s=>String(s??'').replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`),
    sqlClasesDesactualizado:e=>!!e&&e.code==='PGRST202',MOTIVOS_DENUNCIA:{},milesViz:String,pctViz:(x,t)=>Math.round(x/t*100)+'%',
    variacionAdmin:()=>({texto:'',clase:''}),barrasAdminHTML:({titulo,filas})=>`<figure>${titulo}: ${filas.map(f=>f.nombre).join(', ')}</figure>`,
    diaMetricasChile:()=>'2026-12-20',diasEntreFechasClase:()=>1,fechaCortaAdmin:String,
    supabaseClient:{rpc:async n=>{llamadas.push(n);const r=respuestas[n];if(r instanceof Error)throw r;return r;}}};
  vm.createContext(ctx);vm.runInContext(estado.slice(a,b)+leer('src/profesor/admin-hoy.js'),ctx);
  const raiz=new Nodo();raiz.raiz=true;
  raiz.innerHTML=`<button data-admin-area="hoy"></button><div data-admin-panel="hoy">
    <section><ul data-hoy-decide></ul></section><section id="admin-denuncias" hidden></section><section id="admin-denuncias-usuarios" hidden></section>
    <section id="admin-comentarios" hidden><h3>Comentarios</h3><div data-comentarios-lista></div></section><div data-hoy-vacio hidden></div></div>
    <div id="admin-crecimiento-extra"></div>`;
  return {ctx,raiz,llamadas,respuestas,q:s=>raiz.querySelector(s)};
}

(async()=>{
  const casos=[
    ['pintarDenunciasAdmin','admin_denuncias','#admin-denuncias','<h3>Denuncias</h3>',[{id:1,tipo:'perfil',motivo:'spam',autor_nombre:'Profe Sintético',creada:'2026-12-20T12:00:00Z'}],/Profe Sintético/,/supabase\/denuncias_bloqueos\.sql/],
    ['pintarDenunciasUsuariosAdmin','admin_denuncias_usuarios','#admin-denuncias-usuarios','<h3>Denuncias de usuarios</h3>',[{id:2,username:'sintetico',username_actual:'sintetico',motivo:'spam',created_at:'2026-12-20T12:00:00Z'}],/@sintetico/,/supabase\/amigos\.sql/],
    ['pintarComentariosAdmin','admin_comentarios','#admin-comentarios','<h3>Comentarios</h3>',null,null,null],
  ];
  for(const [fn,rpc,sel,titulo,datos,seVe,archivo] of casos)for(const falla of [RED,LANZA]){
    const {ctx,raiz,llamadas,respuestas,q}=montar(),nota=`${fn} ${falla===LANZA?'lanza':'error'}`;
    respuestas[rpc]=falla;await ctx[fn](raiz);
    const caja=q(sel),boton=caja.querySelector('[data-fallo-reintentar]');
    assert(boton,nota+': hay Reintentar');assert.equal(caja.hidden,false,nota+': el aviso se ve');
    assert(raiz.todo.includes(titulo),nota+': conserva el título');
    assert.equal(q('[data-hoy-vacio]').hidden,true,nota+': no dice «Nada espera por ti» si no se sabe');
    assert.equal(q('[data-admin-area="hoy"]').innerHTML,'Hoy',nota+': un fallo no cuenta como pendiente');
    // Vuelve a fallar: el botón sigue ahí. Después responde.
    boton.click();boton.click();await esperar();
    assert.deepEqual(llamadas,[rpc,rpc],nota+': repite solo esa consulta y una vez por toque');
    respuestas[rpc]={data:datos||{pendientes:[],total_pendientes:0},error:null};
    caja.querySelector('[data-fallo-reintentar]').click();await esperar();
    assert.equal(caja.querySelector('[data-fallo-reintentar]'),null,nota+': se va el aviso');
    if(datos){assert.match(caja.innerHTML,seVe);assert.match(q('[data-admin-area="hoy"]').innerHTML,/>1</,nota+': la pestaña cuenta lo que llegó');}
    else{assert.equal(caja.hidden,true);assert.equal(q('[data-hoy-vacio]').hidden,false,nota+': al día, ahora sí');}
  }
  // Sin el SQL: comentarios se esconde y las denuncias dicen qué archivo falta, sin Reintentar.
  for(const [fn,rpc,sel,,,,archivo] of casos){
    const {ctx,raiz,respuestas,q}=montar();respuestas[rpc]=SIN_SQL;await ctx[fn](raiz);
    assert.equal(q(sel).querySelector('[data-fallo-reintentar]'),null);
    if(archivo)assert.match(q(sel).innerHTML,archivo);else assert.equal(q(sel).hidden,true);
  }
  // Un comentario viejo que falla tarde no pisa la carga nueva que sí llegó.
  {
    const {ctx,raiz,q}=montar();let fallar;
    ctx.supabaseClient.rpc=()=>new Promise((_,no)=>{fallar=no;});const vieja=ctx.pintarComentariosAdmin(raiz);
    ctx.supabaseClient.rpc=async()=>({data:{pendientes:[],total_pendientes:0}});await ctx.pintarComentariosAdmin(raiz);
    fallar(LANZA);await vieja;assert.equal(q('#admin-comentarios').hidden,true);
  }

  // Crecimiento: cada tarjeta por su cuenta.
  const U='admin_crecimiento_universidades',E='admin_embudo_cuentas';
  const bien={[U]:{data:[{universidad:'uc',activas:3}]},[E]:{data:{cuentas:4,dias:30}}},textos={[U]:/<figure>Activas por universidad/,[E]:/<figure>Dónde se quedan/};
  for(const [mala,buena] of [[U,E],[E,U]])for(const falla of [RED,LANZA]){
    const {ctx,raiz,llamadas,respuestas,q}=montar(),caja=q('#admin-crecimiento-extra');
    Object.assign(respuestas,bien,{[mala]:falla});await ctx.pintarCrecimientoExtraAdmin(raiz);
    assert.match(caja.todo,textos[buena],'la que llegó se ve');assert.equal(caja.querySelectorAll('[data-fallo-reintentar]').length,1);
    assert(!caja.dataset.cargado,'con un fallo no queda marcada');
    // Volver a entrar reintenta solo la que falta.
    await ctx.pintarCrecimientoExtraAdmin(raiz);await esperar();
    assert.deepEqual(llamadas,[U,E,mala]);assert.match(caja.todo,textos[buena]);
    respuestas[mala]=bien[mala];caja.querySelector('[data-fallo-reintentar]').click();await esperar();
    assert.deepEqual(llamadas,[U,E,mala,mala]);
    assert.match(caja.todo,textos[U]);assert.match(caja.todo,textos[E]);assert.equal(caja.querySelector('[data-fallo-reintentar]'),null);
    await ctx.pintarCrecimientoExtraAdmin(raiz);assert.equal(llamadas.length,4,'ya cargada, no vuelve a pedir');
  }
  {
    const {ctx,raiz,respuestas,q}=montar();Object.assign(respuestas,{[U]:SIN_SQL,[E]:SIN_SQL});await ctx.pintarCrecimientoExtraAdmin(raiz);
    assert.equal(q('#admin-crecimiento-extra').hidden,true,'sin el SQL se esconde');
  }
  console.log('PASS admin-hoy-reintentar');
})().catch(e=>{console.error(e);process.exitCode=1;});
