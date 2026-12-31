// La fecha que vuela a su evaluación, el gráfico que se acerca y el plan que se reacomoda.
// Lo que no puede fallar: el aviso dice la fecha verdadera, las copias se limpian, sin
// movimiento no hay animaciones, y la ventana corta calza exacto con la línea completa.
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..'),orden=JSON.stringify(require('../src/orden.json'));
const leer=n=>fs.readFileSync(path.join(raiz,orden.match(new RegExp(`src/[\\w-]+/${n}\\.js`))[0]),'utf8');

// ─── Fecha ───
function fecha({reducido=false,visible=true,antes=[],despues=[]}){
  const puestos=[],viajes=[],plazos=[];let eventos=antes;
  const nodo=r=>({style:{},isConnected:true,offsetParent:{},setAttribute(){},getBoundingClientRect:()=>r,animate(k,o){const a={k,o};viajes.push(a);return a;},remove(){puestos.splice(puestos.indexOf(this),1);}});
  const dia=nodo({left:40,top:200,bottom:220,width:80,height:20}),campo=nodo({left:20,top:600,width:200,height:40});campo.value='2026-10-20';
  const ctx=vm.createContext({Map,Math,String,innerHeight:844,movimientoReducido:()=>reducido,curvaMovimiento:()=>({duration:200,easing:'ease-out'}),setTimeout:f=>plazos.push(f),esc:x=>x,
    agendaEvents:()=>eventos,agendaEventoKey:e=>e.k,diasHasta:()=>6,cuandoTexto:d=>`En ${d} días`,formatEventDate:()=>({dow:'mar',day:20,mon:'oct'}),
    document:{body:{animate(){},append:x=>puestos.push(x)},createElement:()=>nodo({}),getElementById:()=>nodo({left:90,top:740,bottom:780,width:200,height:40}),querySelector:()=>null,
      querySelectorAll:s=>s.includes('type=date')?[campo]:visible?[{offsetParent:{},querySelector:()=>dia}]:[]}});
  vm.runInContext(leer('fecha-a-su-lugar'),ctx);
  const llegar=ctx.fechaASuLugar();eventos=despues;const texto=llegar();plazos.forEach(f=>f());
  return {texto,puestos,viajes};
}
const ev=(k,f)=>({k,fecha:f,ramo:{color:'#123456'}}),uno={antes:[ev('a','2026-10-01')],despues:[ev('a','2026-10-01'),ev('b','2026-10-20')]};
let r=fecha(uno);
assert.strictEqual(r.texto,'Quedó el mar 20 oct, en 6 días');
assert.strictEqual(r.puestos.length,1);
const centroY=t=>{const [,y]=t.match(/translate\(.+px,(.+)px\)/).map(Number);return 600+20-29+y+29;};
assert.strictEqual(centroY(r.viajes[1].k.at(-1).transform),210,'llega a la fecha de su fila');
r.viajes[1].onfinish();assert.strictEqual(r.puestos.length,0,'al llegar se limpia');
r=fecha({...uno,visible:false});assert.strictEqual(centroY(r.viajes[1].k.at(-1).transform),760,'si la fila no se ve, va al aviso');
r=fecha({...uno,reducido:true});assert.strictEqual(r.texto,'Quedó el mar 20 oct, en 6 días');assert.strictEqual(r.puestos.length+r.viajes.length,0,'sin movimiento queda solo el texto');
assert.strictEqual(fecha({antes:uno.despues,despues:uno.antes}).texto,'Quedó sin fecha');
assert.strictEqual(fecha({antes:uno.antes,despues:uno.antes}).texto,'','si solo cambió la sala, el aviso de siempre');
assert.strictEqual(fecha({antes:[],despues:[ev('a','2026-10-20'),ev('b','2026-10-20')]}).texto,'2 fechas guardadas');

// ─── Gráfico ───
function grafico(serie,anims){
  const n=serie.length,pts=serie.map((v,i)=>({x:n===1?50:i/(n-1)*100,y:(7-v[1])/(7-v[2])*100,clave:v[0]}));
  const el=x=>({style:{},dataset:{},animate(k,o){const a={k,o,el:this,finished:new Promise(f=>{this.fin=f;})};anims.push(a);return a;},...x});
  const puntos=pts.map(p=>el({style:{left:p.x+'%',top:p.y+'%'},dataset:{lectura:p.clave}}));
  const trazo=d=>{const t=el({d});t.getAttribute=()=>t.d;t.setAttribute=(_,v)=>{t.d=v;};return t;};
  const linea=trazo('L'+n),area=trazo('A'+n),svg=el({}),ref=el({style:{top:'50%'}});
  const g=el({offsetHeight:100,offsetWidth:100,querySelectorAll:s=>s==='.evolucion-punto'?puntos:[area,linea],querySelector:s=>s==='svg'?svg:s==='.es-actual'?puntos.at(-1):ref});
  return {pts,linea,svg,g};
}
async function acercar(a,b,reducido=false){
  const anims=[],A=grafico(a,anims),B=grafico(b,anims);let hoy=A;
  const ctx=vm.createContext({Map,Math,parseFloat,Promise,movimientoReducido:()=>reducido,curvaMovimiento:()=>({duration:200})});
  vm.runInContext(leer('acercar-evolucion'),ctx);
  ctx.acercarEvolucion({querySelector:s=>s==='.evolucion-trazado'?hoy.g:null,querySelectorAll:()=>[]},()=>{hoy=B;});
  return {anims,A,B,hoy};
}
(async()=>{
  // [clave, promedio, piso del eje]: la ventana corta tiene otro piso, o sea, otra escala vertical.
  const larga=[['a',5.5,1],['b',4.1,1],['c',5,1],['d',5.6,1],['e',5.2,1]],corta=[['c',5,4],['d',5.6,4],['e',5.2,4]];
  for(const [x,y,cual] of [[larga,corta,1],[corta,larga,0]]){
    const {anims,A,B}=await acercar(x,y),ancha=x===larga?A:B,chica=x===larga?B:A,t=anims.find(q=>q.el===B.linea);
    const [sx,,,sy,tx,ty]=t.k[cual].transform.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number);
    chica.pts.forEach((p,i)=>{const o=ancha.pts[i+2];assert(Math.abs(o.x*sx+tx-p.x)<1e-6&&Math.abs(o.y*sy+ty-p.y)<1e-6,'cada nota calza en las dos ventanas');});
    assert.strictEqual(B.linea.d,'L5','se mueve la línea completa');
    B.linea.fin();await new Promise(f=>setImmediate(f));
    assert.strictEqual(B.linea.d,'L'+y.length,'al final queda la suya');assert.strictEqual(B.svg.style.clipPath,'');
  }
  let q=await acercar(larga,[['e',5.2,4]]);assert(!/NaN|Infinity/.test(JSON.stringify(q.anims.map(a=>a.k))),'con una sola nota también calcula');
  assert.strictEqual((await acercar(larga,corta,true)).anims.length,0,'sin movimiento, nada');
  assert.strictEqual((await acercar(larga,[['z',5,4]])).anims.length,0,'si no es la misma serie, no inventa el recorrido');
  q=await acercar(larga,larga);assert(q.anims.length===0&&q.hoy===q.B,'mismas notas: solo se repinta');
  // Cada gesto es un extra: sin él, todo se guarda y se pinta igual.
  const ag=fs.readFileSync(path.join(raiz,'src/render-agenda/estado-y-orden.js'),'utf8');
  assert.strictEqual((ag.match(/window\.fechaASuLugar&&fechaASuLugar\(\)/g)||[]).length,2);assert.strictEqual((ag.match(/llegar&&llegar\(\)\|\|/g)||[]).length,2);
  assert(leer('estadisticas-evolucion').includes('if(window.acercarEvolucion)acercarEvolucion(origen,pintar);else pintar();'));
  console.log('PASS: 24   FAIL: 0');
})().catch(e=>{console.error(e);process.exit(1);});
