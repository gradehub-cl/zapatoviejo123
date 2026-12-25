// «Por cobrar» del admin: lo que debe cada profe se calcula (consumido menos
// pagado), sin depender de marcar «En deuda». Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ctx={console,Intl,esc:s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),
  document:{addEventListener(){},getElementById(){return null;}}};
vm.createContext(ctx);vm.runInContext((fs.readFileSync(path.join(__dirname,'../marketplace.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'../profesor.js'),'utf8')),ctx);
const run=c=>vm.runInContext(c,ctx);
const ahora=Date.parse('2026-12-14T15:00:00Z'),d=k=>new Date(ahora+k*864e5).toISOString();
// $100 por día, $10 por vista, $1.000 por contacto (tarifa_campana).
const campana=(dias,vistas,contactos,tope)=>({dias:14,tope_clp:tope,dias_cobrados:dias,vistas,aperturas:0,contactos});
const anuncio=(id,extra)=>({id,titulo:'Clase '+id,estado:'publicado',ramos_siglas:['TEST100'],precio_clp:10000,...extra});
ctx.__ahora=ahora;
ctx.__profes=[
  {user_id:'p1',nombre:'Profe Uno',estado:'aprobado',anuncios:[
    // Terminó hace 10 días: $1.000 + $1.000 + $5.000 = $7.000; nada pagado → atrasada.
    anuncio('t1',{publicado_at:d(-20),vence_at:d(-10),campana:campana(10,100,5,15000),cobros:[]}),
    // Republicada: la campaña parte en d(-30); pagó $4.000 de la primera publicación.
    // Consumo total $9.000 → debe $5.000 (no $9.000).
    anuncio('r1',{publicado_at:d(-12),vence_at:d(-2),campana:campana(20,200,5,20000),
      cobros:[{publicado_at:d(-30),estado:'cobrado',monto_clp:4000,actualizado_at:d(-25)}]}),
    // Activa: lo consumido va «en curso», no «te debe».
    anuncio('c1',{publicado_at:d(-3),vence_at:d(4),campana:campana(3,50,0,10000),cobros:[]}),
  ]},
  {user_id:'p2',nombre:'Profe Dos',estado:'aprobado',anuncios:[
    // Pagada entera este mes.
    anuncio('p1a',{publicado_at:d(-9),vence_at:d(-1),campana:campana(8,20,1,10000),
      cobros:[{publicado_at:d(-9),estado:'cobrado',monto_clp:2000,actualizado_at:d(0)}]}),
    // Sin costo: no suma ni pide cobro.
    anuncio('g1',{precio_clp:0,publicado_at:d(-5),vence_at:d(-1),campana:{...campana(4,10,0,null),sin_costo:true},cobros:[]}),
  ]},
];
ctx.__inicios=run(`iniciosCampanaAdmin([{anuncio_id:'r1',inicio:'${d(-30)}'},{anuncio_id:'t1',inicio:'-infinity'},{anuncio_id:'x',inicio:'no'}])`);
const r=run('porCobrarAdmin(__profes,__ahora,__inicios)');
assert.equal(r.debe,7000+5000,'te deben = terminadas, restando lo ya pagado de la campaña republicada');
assert.equal(r.enCurso,800,'la activa va en curso: 3 días + 50 vistas');
assert.equal(r.activas,1);assert.equal(r.topeEnCurso,10000);
assert.equal(r.pagadoMes,2000,'pagado del mes por fecha de registro (Chile)');
assert.equal(r.pagadoTotal,6000);
assert.equal(r.proximo.k.a.id,'t1','el próximo cobro es la terminada más antigua');
assert.equal(r.profes[0].p.user_id,'p1','primero quien más debe');
assert.equal(r.profes[0].atrasadas,1,'atrasada después de 7 días');
assert.equal(r.profes[1].sinCosto,1);
// Sin el SQL nuevo solo cuenta lo pagado de la publicación actual (no se inventa).
assert.equal(run('porCobrarAdmin(__profes,__ahora,null)').debe,7000+9000);
// Lo anotado «En deuda» en una campaña anterior sigue contando.
ctx.__viejo=[{user_id:'p3',nombre:'Profe Tres',estado:'aprobado',anuncios:[anuncio('v1',{publicado_at:d(-5),vence_at:d(-1),campana:campana(4,0,0,10000),
  cobros:[{publicado_at:d(-60),estado:'deuda',monto_clp:3000}]})]}];
assert.equal(run('porCobrarAdmin(__viejo,__ahora,new Map())').debe,400+3000);
// La cuenta de cada campaña nunca pasa del tope.
const k=run(`cuentaCampanaAdmin({...__profes[0].anuncios[0],campana:{dias:14,tope_clp:3000,dias_cobrados:10,vistas:900,aperturas:0,contactos:9}},__ahora,null)`);
assert.equal(k.consumido,3000);assert.equal(k.saldo,3000);
// HTML: cifras, rojo solo para lo atrasado, botón de pago y destino estable.
const html=run('porCobrarAdminHTML(__profes,__ahora,__inicios)');
assert.match(html,/Te deben<\/span><strong>\$12\.000<\/strong>/);
assert.match(html,/Próximo cobro<\/span><strong>\$7\.000<\/strong>/);
assert.match(html,/data-pc-pagar="t1"/);assert.match(html,/data-pc-pagar="r1"/);
assert.doesNotMatch(html,/data-pc-pagar="p1a"/,'una pagada no ofrece pagar');
assert.match(html,/data-pc-deshacer="p1a"/);
assert.match(html,/Cobrar ahora/,'la activa se puede cobrar por adelantado');
assert.equal((html.match(/pc-chip-atraso/g)||[]).length,1);
assert.doesNotMatch(html,/--(green|yellow|red)|semaforo|sem-/,'no usa el semáforo de notas');
assert.doesNotMatch(html,/<[^>]*(onclick|onchange)=/,'sin handlers en línea');
const vacio=run('porCobrarAdminHTML([],__ahora,null)');
assert.match(vacio,/Al día/);assert.match(vacio,/Todavía no hay campañas con costo/);
// Pagar suma a lo ya pagado de la publicación: nunca pisa un pago anterior.
const llamadas=[];let repintado=0;
class N{constructor(a={}){this.dataset=a.dataset||{};this.attrs={};this.hidden=true;this.value=a.value||'';this.listeners={};this.isConnected=true;this.children={};}
  addEventListener(k,f){this.listeners[k]=f;}setAttribute(k,v){this.attrs[k]=v;}removeAttribute(k){delete this.attrs[k];}focus(){}
  querySelector(s){return this.children[s]||null;}querySelectorAll(s){return this.children[s]||[];}}
const hoja=new N(),boton=new N({dataset:{pcPagar:'p1a'}});
const monto=new N({value:''}),queda=new N(),error=new N(),confirmar=new N(),cancelar=new N();
const opciones=[new N({dataset:{pcOpcion:'todo'}}),new N({dataset:{pcOpcion:'otro'}})];
Object.defineProperty(hoja,'innerHTML',{set(){Object.assign(hoja.children,{'[data-pc-monto]':monto,'[data-pc-queda]':queda,'[data-pc-error]':error,'[data-pc-confirmar]':confirmar,'[data-pc-cancelar]':cancelar,'[data-pc-opcion]':opciones});}});
const caja=new N();caja.children={'[data-pc-pagar]':[boton],'[data-pc-ir]':[],'[data-pc-deshacer]':[],'[data-pc-prof]':[],'#pc-hoja-p1a':hoja};
const raiz={querySelector:s=>s==='[data-admin-por-cobrar]'?caja:null};
ctx.marcarCobroAdmin=async a=>{llamadas.push(a);return {data:true};};ctx.showToast=()=>{};
ctx.campoPesos=()=>{};
// p1a ya está pagada: para probar la suma, el profe consume más después del pago.
ctx.__p=[{...ctx.__profes[1],anuncios:[{...ctx.__profes[1].anuncios[0],campana:campana(8,20,2,10000)}]}];
ctx.__raiz=raiz;ctx.__rep=async()=>{repintado++;};
run('enlazarPorCobrarAdmin(__raiz,__p,__ahora,null,__rep)');
boton.listeners.click();
assert.equal(hoja.hidden,false,'abre la hoja');
opciones[1].listeners.click();monto.value='$500';monto.listeners.input();
(async()=>{
  await confirmar.listeners.click();
  assert.deepEqual(JSON.parse(JSON.stringify(llamadas.at(-1))),{p_anuncio_id:'p1a',p_publicado_at:ctx.__p[0].anuncios[0].publicado_at,p_estado:'cobrado',p_monto_clp:2500},'2.000 anteriores + 500');
  assert.equal(repintado,1);
  monto.value='$9.999';await confirmar.listeners.click();
  assert.equal(llamadas.length,1,'no deja pagar más de lo que debe');
  assert.match(error.textContent,/entre \$1 y \$1\.000/);
  // Sin señal supabase-js no lanza: devuelve el error del fetch, que no llega crudo a la hoja.
  ctx.marcarCobroAdmin=async()=>({error:{message:'TypeError: Load failed',details:'',hint:'',code:''}});
  monto.value='$500';await confirmar.listeners.click();
  assert.equal(error.textContent,'No se guardó el pago. Actualiza e intenta de nuevo.');
  assert.doesNotMatch(error.textContent,/TypeError/);
  assert.equal(repintado,1,'un pago fallido no repinta');
  // mensajeErrorAdmin (admin-hoy.js) también es el de Denuncias: solo pasa un P0001 corto o un Error propio.
  const msj=(e)=>{ctx.__e=e;return run("mensajeErrorAdmin(__e,'Respaldo.')");};
  assert.equal(msj({message:'TypeError: Failed to fetch',code:''}),'Respaldo.');
  assert.equal(msj({message:'permission denied for function admin_resolver_denuncia',code:'42501'}),'Respaldo.');
  assert.equal(msj({message:'column "x" does not exist',code:'P0001'}),'Respaldo.','P0001 con texto de Postgres tampoco');
  assert.equal(msj({message:'la denuncia ya fue resuelta',code:'P0001'}),'La denuncia ya fue resuelta');
  assert.equal(msj(run("new TypeError('Load failed')")),'Respaldo.');
  assert.equal(msj(run("new TypeError('Cannot read properties of null')")),'Respaldo.','un TypeError de código no se muestra');
  assert.equal(msj(run("Error('Elige un PDF de hasta 10 MB.')")),'Elige un PDF de hasta 10 MB.');
  assert.equal(msj(null),'Respaldo.');assert.equal(msj(undefined),'Respaldo.');
  // Hoy, Personas y «Cobrado por mes» dicen lo mismo que Por cobrar (21-12-2026).
  assert.equal(r.deudas.reduce((t,x)=>t+x.monto,0),r.debe,'cada peso de «Te deben» tiene su fecha');
  ctx.vistaAdmin=ctx.vistaAdmin||{};
  const hoy=run('hoyAdminHTML(__profes,__ahora,[],__inicios)');
  assert.match(hoy,/\$12\.000 por cobrar/);
  assert.match(hoy,/data-hoy-n="2"/,'cuenta las dos campañas terminadas que deben, no las que no tienen fila de cobro');
  assert.match(hoy,/2 campañas terminadas · Profe Uno</,'solo nombra a quien debe');
  assert.match(hoy,/data-admin-gestion-prof="p1"/,'con una sola persona, abre su cuenta directo');
  // Campaña terminada sin consumo y sin fila de cobro: antes salía «1 campaña por cobrar» con Por cobrar al día.
  ctx.__alDia=[{user_id:'p3',nombre:'Profe Tres',estado:'aprobado',anuncios:[anuncio('z1',{publicado_at:d(-9),vence_at:d(-1),campana:campana(0,0,0,10000),cobros:[]})]}];
  assert.equal(run('porCobrarAdmin(__alDia,__ahora).debe'),0);
  assert.doesNotMatch(run('hoyAdminHTML(__alDia,__ahora,[])'),/por cobrar|adm-hoy-deuda/,'sin deuda no aparece en Hoy');
  const personas=run('panelProfesoresAdminHTML(__profes,__ahora,__inicios)');
  assert.match(personas,/Profe Uno<\/b><span><button[^>]*data-admin-ir="anuncios:cobros"[^>]*>Debe \$12\.000 ›/,'Por resolver dice cuánto debe');
  assert.match(personas,/Te debe<\/small><b>\$12\.000<\/b>/);
  assert.doesNotMatch(personas,/Profe Dos<\/b><span><button[^>]*anuncios:cobros/,'quien pagó todo no aparece por resolver');
  const graficos=run('clasesEstadisticasAdminHTML(__profes,null,__ahora,__inicios)');
  assert.match(graficos,/cobrados en seis meses · \$12\.000 por cobrar/,'el gráfico usa la misma deuda que Por cobrar');
  // «Terminó hoy/ayer/hace N días» cuenta días de Chile, no bloques de 24 h (lunes 21-12 09:00 Chile).
  ctx.__lun=Date.parse('2026-12-21T12:00:00Z');
  for(const [vence,texto] of [['2026-12-20T23:00:00Z','terminó ayer'],['2026-12-20T02:00:00Z','terminó hace 2 días'],['2026-12-21T11:00:00Z','terminó hoy'],['2026-12-16T15:00:00Z','terminó hace 5 días']]){
    ctx.__v=vence;
    assert.equal(run('cuandoTerminoAdmin({enCurso:false,fin:Date.parse(__v)},__lun)'),texto,'por cobrar '+vence);
    const t=run("vigenciaTextoAdmin({publicado_at:'2026-12-01T15:00:00Z',vence_at:__v},'expirado',__lun)");
    assert.ok(t.endsWith('· '+texto),'clases '+vence+': '+t);
  }
  console.log('PASS por cobrar: saldo calculado, republicación, tope, atrasos, sin costo y pago que suma');
})().catch(e=>{console.error(e);process.exit(1);});
