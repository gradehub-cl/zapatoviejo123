// Admin › Programas: si falla la consulta de profes se reintenta sola, sin repetir
// la búsqueda ni las diferencias; y la fecha de los PDFs va en hora de Chile.
process.env.TZ='UTC';
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const read=f=>fs.readFileSync(f,'utf8');
const estado=read('src/app/estado-y-notas.js');
const helper=estado.slice(estado.indexOf('function falloCargaHTML'),estado.indexOf('\n}\n',estado.indexOf('function pintarFalloCarga'))+3);
const nodo=(sel={})=>({dataset:{},isConnected:true,textContent:'',innerHTML:'',listeners:{},addEventListener(k,f){this.listeners[k]=f;},querySelector:s=>sel[s]||null,querySelectorAll:s=>sel[s+'[]']||[],closest:()=>null});
const pausa=()=>new Promise(r=>setImmediate(r));

async function abrirFicha(fallar){
 const ctx={esc:s=>String(s).replaceAll('<','&lt;').replaceAll('>','&gt;'),TENANTS:{uc:{label:'UC'}},semester:()=>'2026-2'};
 vm.createContext(ctx);vm.runInContext(helper,ctx);vm.runInContext(read('src/marketplace/admin-pautas.js'),ctx);
 const boton={disabled:false,textContent:'Reintentar'},profes=nodo(),destino=nodo();
 profes.querySelector=s=>s==='[data-fallo-reintentar]'&&profes.innerHTML.includes('data-fallo-reintentar')?boton:null;
 const detalle=Object.assign(nodo({'[data-pauta-discrepancias]':destino,'[data-programa-profes]':profes}),{open:false});detalle.dataset.fila='0';
 const resultados=nodo({'.pautas-banco-fila[]':[detalle]});
 const filtros=Object.assign(nodo(),{elements:{tenant:{value:'uc'},periodo:{value:'2026-2'},buscar:{value:'SYN100'}}});
 const llamadas=[],veces=n=>llamadas.filter(x=>x===n).length;
 const fila={sigla:'SYN100',nombre:'Ramo sintético',periodo:'2026-2',pauta:{coordinado:false},faltantes:[],variantes:[],estado:'sin_pauta'};
 ctx.supabaseClient={rpc:async n=>{
  llamadas.push(n);
  if(n==='admin_pautas_banco')return {data:[fila]};
  if(n==='pautas_sugeridas'){
   if(veces(n)===1)return fallar();
   return {data:[{huella:'a',respaldos:3,seccion:1,profe:'p1',profesor:'Profe Sintético'}]};
  }
  return {data:[]};
 }};
 ctx.pdfsProgramaPeriodoAdmin=async()=>[];
 await ctx.renderAdminPautas(nodo({form:filtros,'[data-pautas-resultados]':resultados}));await pausa();
 return {ctx,boton,profes,destino,veces};
}

(async()=>{
 for(const fallar of [()=>({error:{message:'sintético'}}),()=>{throw new TypeError('Load failed');}]){
  const {boton,profes,destino,veces}=await abrirFicha(fallar);
  assert.match(profes.innerHTML,/No pudimos cargar los profes/);
  assert.equal(typeof boton.onclick,'function','el fallo trae su botón de reintento');
  assert.equal(destino.innerHTML,'Sin diferencias registradas.');
  boton.onclick();await pausa();
  assert.match(profes.innerHTML,/Profe Sintético/);assert.doesNotMatch(profes.innerHTML,/data-fallo-reintentar/);
  assert.equal(veces('pautas_sugeridas'),2);
  assert.equal(veces('admin_pautas_banco'),1,'no repite la búsqueda');
  assert.equal(veces('admin_discrepancias_pauta'),1,'no repite las diferencias');
 }
 const {ctx}=await abrirFicha(()=>({data:[]}));
 const html=ctx.pdfsProgramaAdminHTML([{id:'e1',seccion:2,paginas:3,created_at:'2026-12-25T01:30:00Z',autoriza_ia:true}]);
 assert.match(html,/24-12-2026/,'22:30 del 24 en Chile sigue siendo 24');assert.doesNotMatch(html,/25-12-2026/);
 console.log('PASS admin programas: reintento de profes y fecha en hora de Chile');
})().catch(e=>{console.error(e);process.exit(1);});
