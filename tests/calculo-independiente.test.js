// Un segundo cálculo, escrito desde los reglamentos y no desde el motor, para
// encontrar lo que las pruebas del motor no ven. Usa fracciones exactas (sin
// punto flotante) y prueba todas las formas de usar un examen que reemplaza.
//
// Compara ramos al azar con semilla fija: la nota final tiene que ser la misma y
// la nota necesaria nunca puede ser menor a la real (regla de Lucas). Una mayor
// es tolerable y solo se cuenta. Las pautas son sintéticas.
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
['data.js','engine.js','app.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx));
const g=n=>vm.runInContext(n,ctx),S=g('S');
let ok=0,bad=0;
const chk=(n,c,d)=>{if(c){ok++;console.log('✅ '+n);}else{bad++;console.error('❌ '+n+(d?`\n   ${d}`:''));}};

// ── Fracciones exactas ──
const mcd=(a,b)=>{a=a<0n?-a:a;while(b)[a,b]=[b,a%b];return a;};
class F{
  constructor(n,d=1n){if(d<0n){n=-n;d=-d;}const k=mcd(n,d)||1n;this.n=n/k;this.d=d/k;}
  static de(x){
    if(x instanceof F)return x;
    const [a,b='']=String(x).split('.');
    // 33,3333… es un tercio de 100: se busca la fracción corta que lo explica.
    if(b.length>10)for(let q=1;q<=2000;q++){const p=Math.round(x*q);if(Math.abs(p/q-x)<1e-12)return new F(BigInt(p),BigInt(q));}
    return new F(BigInt(a+b),10n**BigInt(b.length));
  }
  mas(o){o=F.de(o);return new F(this.n*o.d+o.n*this.d,this.d*o.d);}
  menos(o){o=F.de(o);return new F(this.n*o.d-o.n*this.d,this.d*o.d);}
  por(o){o=F.de(o);return new F(this.n*o.n,this.d*o.d);}
  div(o){o=F.de(o);return new F(this.n*o.d,this.d*o.n);}
  cmp(o){o=F.de(o);const x=this.n*o.d-o.n*this.d;return x<0n?-1:x>0n?1:0;}
  num(){return Number(this.n)/Number(this.d);}
  aprox(d){const k=10n**BigInt(d);return new F((2n*this.n*k+this.d)/(2n*this.d),k);} // 3,95 → 4,0
  trunca(d){const k=10n**BigInt(d);return new F(this.n*k/this.d,k);}
  techo(d){const k=10n**BigInt(d),x=this.n*k;return new F(x/this.d+(x%this.d?1n:0n),k);}
}
const f=F.de,menor=(a,b)=>a.cmp(b)<=0?a:b;
const pond=xs=>{let s=f(0),w=f(0);for(const [v,p] of xs){s=s.mas(v.por(p));w=w.mas(p);}return w.cmp(0)>0?s.div(w):null;};

// ── Reglas de cada universidad (docs/guia/datos-y-motor.md) ──
const COMUN={min:1,max:7,aprueba:4,oficial:x=>x.aprox(1)};
const U={
  uandes:{...COMUN,oficial:x=>x.aprox(2).aprox(1),presentacion:3,examenes:['Examen','Examen final']}, // arts. 22 y 27
  udd:{...COMUN,examen:3,examenes:['Examen','Examen final']},                                         // arts. 36 y 37
  fen:{...COMUN,sinDescarte:true},                                                                     // el descarte lo elige la persona
  usm:{min:0,max:100,aprueba:55,oficial:x=>x.aprox(1)},                                                // art. 29
};
const reglas=t=>U[t]||COMUN;
const cumple=(v,r)=>(r.exacto?v:v.aprox(r.decimales??1)).cmp(r.min)>=0;

function promedio(e,ns,u,prog){
  let xs=ns.map((v,i)=>[f(v),f(e.pesosNotas?.[i]??e.pesosCasillas?.[i]??1)]);
  const quita=u.sinDescarte?0:Math.min(e.descarta?.count||0,xs.length-1);
  if(quita>0)xs=xs.map((x,i)=>[...x,i]).sort((a,b)=>a[0].cmp(b[0])||a[2]-b[2]).slice(quita);
  const v=pond(xs);
  return prog.parcial?v.aprox(prog.parcial):v;
}
function finalCon(prog,notas,u,bonus){
  const E=prog.evals,val=new Map(E.map(e=>[e.nombre,promedio(e,notas.get(e.nombre),u,prog)]));
  const suma=(v,b)=>menor(f(u.max),v.mas(b.suma));
  bonus.filter(b=>b.a!=='final').forEach(b=>val.set(b.a,suma(val.get(b.a),b)));
  const peso=new Map(E.map(e=>[e.nombre,f(e.peso)])),de=ns=>ns.map(n=>[val.get(n),peso.get(n)]);
  const junto=prog.grupos.find(x=>x.redondearPonderado)?.evals||[];
  let filas=de(E.map(e=>e.nombre).filter(n=>!junto.includes(n)));
  if(junto.length){const d=prog.grupos[0].redondearPonderado;filas.push([pond(de(junto)).aprox(d===true?1:d),de(junto).reduce((s,x)=>s.mas(x[1]),f(0))]);}
  if(prog.redondeo)filas=prog.redondeo.grupos.map(k=>{const m=pond(de(k.evals));return [k.modo==='truncar'?m.trunca(1):m.aprox(1),de(k.evals).reduce((x,y)=>x.mas(y[1]),f(0))];})
    .concat(de(E.map(e=>e.nombre).filter(n=>!prog.redondeo.grupos.some(k=>k.evals.includes(n)))));
  let v=pond(filas);
  if(prog.parcial)v=v.aprox(prog.parcial);
  bonus.filter(b=>b.a==='final').forEach(b=>{v=suma(v,b);});
  const grupos=[...prog.grupos],ex=E.filter(e=>u.examenes?.includes(e.nombre));
  if(ex.length===1){
    const x=ex[0].nombre,resto=E.filter(e=>e.nombre!==x).map(e=>e.nombre);
    if(u.examen&&!ex[0].min&&!grupos.some(k=>k.evals.length===1&&k.evals[0]===x))grupos.push({evals:[x],min:u.examen,cap:'self',efecto:'reemplazar'});
    if(u.presentacion&&resto.length&&!grupos.some(k=>k.evals.length===resto.length&&resto.every(n=>k.evals.includes(n))))grupos.push({evals:resto,min:u.presentacion,cap:'self',exacto:true});
  }
  // Con casillas de distinto peso, el mínimo es sobre el promedio simple.
  const paraMin=e=>e.pesosCasillas?pond(notas.get(e.nombre).map(x=>[f(x),f(1)])):val.get(e.nombre);
  const topes=E.filter(e=>e.min&&!cumple(paraMin(e),e)).map(e=>f(e.cap)),reemplazan=[];
  for(const k of grupos){const m=pond(de(k.evals));if(!cumple(m,k))(k.efecto?reemplazan:topes).push(k.cap==='self'?m:f(k.cap));}
  for(const c of prog.conteo)if(E.filter(e=>c.evals.includes(e.nombre)&&!cumple(paraMin(e),c)).length>=c.cantidad)topes.push(f(c.cap));
  if(reemplazan.length)v=reemplazan.reduce(menor);
  const todos=[...topes,...reemplazan];
  return {v:topes.reduce(menor,v),tope:todos.length?todos.reduce(menor):null};
}
// Todas las formas de usar el reemplazo; se queda con la que más conviene.
function mejorFinal(prog,notas,t,bonus){
  const u=reglas(t);let mejor=finalCon(prog,notas,u,bonus);
  const r=prog.reemplazo;if(!r)return mejor;
  let fuente=promedio(prog.evals.find(e=>e.nombre===r.fuente),notas.get(r.fuente),u,prog);
  bonus.filter(b=>b.a===r.fuente).forEach(b=>{fuente=menor(f(u.max),fuente.mas(b.suma));});
  if(r.minFuente&&fuente.cmp(r.minFuente)<0)return mejor;
  const hojas=r.destinos.flatMap(n=>notas.get(n).map((_,i)=>[n,i]));
  for(let m=1;m<1<<hojas.length;m++){
    if(!r.todas&&(m&(m-1)))continue;
    const otras=new Map([...notas].map(([k,v])=>[k,v.slice()]));
    hojas.forEach(([n,i],b)=>{if(m>>b&1)otras.get(n)[i]=fuente;});
    const x=finalCon(prog,otras,u,bonus);if(x.v.cmp(mejor.v)>0)mejor=x;
  }
  return mejor;
}
function oficial({v,tope},t,modo){
  if(modo==='truncar')return v.trunca(1);
  if(modo==='normal')return v.aprox(1);
  if(modo==='arriba')return tope?menor(v.techo(1),tope.trunca(1)):v.techo(1);
  return reglas(t).oficial(v);
}

// ── Ramos al azar ──
let estado=20261223;
const rnd=()=>{estado=estado+0x6D2B79F5|0;let q=Math.imul(estado^estado>>>15,1|estado);q=q+Math.imul(q^q>>>7,61|q)^q;return ((q^q>>>14)>>>0)/4294967296;};
const ent=(a,b)=>a+Math.floor(rnd()*(b-a+1)),uno=a=>a[ent(0,a.length-1)],prob=p=>rnd()<p;
const NOMBRES=['Certamen 1','Certamen 2','Controles','Tareas','Informe'];
function programaAlAzar(t){
  const usm=t==='usm',u=reglas(t),cap=usm?54:3.9,m=ent(2,6),pesos=[];
  if(prob(.2))pesos.push(...Array(m).fill(100/m));
  else{let q=100;for(let i=0;i<m-1;i++){const x=ent(1,Math.max(1,Math.floor(q/(m-i)*1.6)))-(prob(.2)?.5:0);pesos.push(x);q-=x;}pesos.push(q);}
  const conExamen=m>5||prob(.75);
  const evals=pesos.map((peso,i)=>{
    const examen=conExamen&&i===m-1,e={nombre:examen?uno(['Examen','Examen final']):NOMBRES[i],peso};
    if(!examen&&prob(.35)){e.n=ent(2,5);if(prob(.45))e.descarta={count:ent(1,e.n-1)};else if(prob(.2))e.pesosCasillas=Array.from({length:e.n},()=>uno([1,1,1.5,2]));}
    else if(!examen&&prob(.12)){e.lista=true;if(prob(.4))e.descarta={count:1};}
    if(prob(.18))Object.assign(e,{min:usm?uno([40,50,55]):uno([3,3.5,3.95,4,4.5]),cap},prob(.3)?{exacto:true}:{});
    return e;
  });
  const prog={evals,grupos:[],conteo:[]};
  if(prob(.4)){
    const ev=evals.filter((e,i)=>prob(.6)&&!(conExamen&&i===m-1&&prob(.8))).map(e=>e.nombre),propio=prob(.6);
    if(ev.length)prog.grupos.push({evals:ev,min:usm?uno([50,55]):uno([3,3.5,4,5]),cap:propio?'self':cap,...(propio&&prob(.4)?{efecto:'reemplazar'}:{}),
      ...(prob(.3)?{exacto:true}:{}),...(!usm&&prob(.1)?{decimales:2}:{}),...(!usm&&prob(.1)?{redondearPonderado:uno([true,2])}:{})});
  }
  if(m>3&&prob(.06))prog.conteo.push({evals:evals.map(e=>e.nombre),cantidad:2,min:u.aprueba,cap});
  if(prob(.05))prog.parcial=2;
  if(conExamen&&prob(.25)){
    const destinos=evals.slice(0,-1).filter(()=>prob(.6)).map(e=>e.nombre);
    if(destinos.length)prog.reemplazo={fuente:evals[m-1].nombre,destinos,todas:prob(.4),...(prob(.3)?{minFuente:usm?55:4}:{})};
  }
  return prog;
}
function ramoDe(prog){
  const id=n=>'c'+prog.evals.findIndex(e=>e.nombre===n),origen='editor';
  const r={id:'r',nombre:'Ramo sintético',origen:null,gates:[],categorias:prog.evals.map((e,i)=>({id:'c'+i,nombre:e.nombre,peso:e.peso,directNota:!e.lista,notas:[],
    ...(e.n?{slots:e.n}:{}),...(e.descarta?{dropLowest:e.descarta}:{}),...(e.pesosCasillas?{pesosCasillas:e.pesosCasillas}:{})}))};
  prog.evals.forEach(e=>{if(e.min)r.gates.push({type:'min_grade_required',catId:id(e.nombre),min:e.min,cap:e.cap,origen,...(e.exacto?{exacto:true}:{})});});
  prog.grupos.forEach(({evals,...x})=>r.gates.push({type:'group_min',catIds:evals.map(id),origen,...x}));
  prog.conteo.forEach(({evals,...x})=>r.gates.push({type:'count_below',catIds:evals.map(id),origen,...x}));
  if(prog.parcial)r.gates.push({type:'redondeo_parcial',decimales:prog.parcial,origen});
  const x=prog.reemplazo;
  if(x)r.reemplazosOptativos=[{tipo:'reemplazo',fuenteId:id(x.fuente),destinosIds:x.destinos.map(id),rendidasIds:[],...(x.todas?{cantidad:'todas'}:{}),...(x.minFuente?{minFuente:x.minFuente}:{})}];
  return r;
}
const sinAgregar=prog=>f(100).menos(prog.evals.reduce((a,e)=>a.mas(e.peso),f(0)));
// Deja el ramo con sus notas (null = pendiente) y devuelve la cuenta exacta con
// `v` en todo lo que falta, incluido el porcentaje sin agregar.
function preparar(t,prog,notas,{bonus=[],modo=null}={}){
  const r=ramoDe(prog);
  S.tenant=t;S.carrera=null;S.ramos=[r];
  prog.evals.forEach((e,i)=>notas[i].forEach((v,s)=>{if(v!==null)r.categorias[i].notas.push({id:`n${i}_${s}`,nombre:'n',valor:v,peso:e.pesosNotas?.[s]||1,...(e.n?{slot:s}:{})});}));
  if(modo)r.redondeoFinal=modo;
  if(bonus.length){
    r.bonus=bonus.map((b,i)=>({id:'b'+i,entrada:'decimas',max:5,destino:b.a==='final'?'final':'c'+prog.evals.findIndex(e=>e.nombre===b.a)}));
    r.bonusIngresado=Object.fromEntries(bonus.map((b,i)=>['b'+i,Math.round(b.suma*10)]));
  }
  const falta=sinAgregar(prog),incompleto=falta.cmp(0)>0;
  const con=v=>{
    const mapa=new Map(prog.evals.map((e,i)=>[e.nombre,notas[i].map(x=>x??v)]));
    if(incompleto)mapa.set('Sin agregar',[v]);
    return oficial(mejorFinal(incompleto?{...prog,evals:[...prog.evals,{nombre:'Sin agregar',peso:falta}]}:prog,mapa,t,bonus),t,modo);
  };
  return {r,con,incompleto,pendiente:incompleto||notas.flat().includes(null)};
}
const mostrada=(r,meta)=>{const n=g('notaNecesaria')(r,meta);return n===null?null:Math.max(reglas(S.tenant).min,Number(g('nfNecesariaDato')(n)));};
const finalApp=r=>g('notaFinalOficial')(g('ramoAvg')(r),r);

console.log('\n=== Ramos al azar contra el segundo cálculo ===');
const malas={final:[],menor:[],salida:[],sinDato:[]};let finales=0,necesarias=0,mayores=0;
for(let i=0;i<4000;i++){
  const t=uno(['uc','uandes','uandes','udd','udd','fen','uai','usm']),usm=t==='usm',prog=programaAlAzar(t);
  if(prob(.12))prog.evals[0].peso/=2;
  const bonus=!usm&&prob(.15)?[{a:prob(.6)?'final':uno(prog.evals).nombre,suma:ent(1,5)/10}]:[];
  const modo=!usm&&prob(.15)?uno(['normal','arriba','truncar']):null;
  const centro=2.8+rnd()*2.4,ancho=uno([1,2,6]),faltan=uno([0,.2,.5,.8]);
  const nota=()=>{const v=Math.max(1,Math.min(7,centro+(rnd()-.5)*ancho));return usm?Math.round((v-1)/6*100):prob(.1)?Math.round(v*100)/100:Math.round(v*10)/10;};
  const notas=prog.evals.map(e=>{
    if(!e.n&&prob(faltan))return [null];
    const xs=Array.from({length:e.n||(e.lista?ent(1,4):1)},()=>e.n&&prob(faltan)?null:nota());
    if(e.lista)e.pesosNotas=xs.map(()=>prob(.3)?2:1);
    return xs;
  });
  const {r,con,pendiente}=preparar(t,prog,notas,{bonus,modo}),caso=()=>JSON.stringify({t,prog,bonus,modo,notas});
  const u=reglas(t);
  if(!pendiente){
    finales++;
    const real=con(null).num(),app=finalApp(r);
    if(Math.abs(real-app)>1e-9)malas.final.push(`es ${real} y la app dice ${app}: ${caso()}`);
    continue;
  }
  necesarias++;
  const meta=prob(.75)?u.aprueba:usm?70:uno([4.5,5,5.5,6]),pide=mostrada(r,meta),paso=usm?1:.1,llega=v=>con(v).cmp(meta)>=0;
  // Con 99 % y todo rendido el ramo está terminado: lo que falta es redondeo.
  if(pide===null){if(notas.flat().includes(null)||sinAgregar(prog).cmp(1)>0)malas.sinDato.push(caso());}
  else if(pide>u.max){if(llega(u.max))malas.salida.push(`meta ${meta}: ${caso()}`);}
  else if(!llega(pide))malas.menor.push(`meta ${meta}, pide ${pide} y queda ${con(pide).num()}: ${caso()}`);
  else if(pide>u.min&&llega(Math.round((pide-paso)*10)/10))mayores++;
}
const corta=xs=>xs.sort((a,b)=>a.length-b.length)[0];
chk(`${finales} notas finales iguales`,finales>400&&!malas.final.length,corta(malas.final));
chk(`${necesarias} notas necesarias: ninguna es menor a la real`,necesarias>2000&&!malas.menor.length,corta(malas.menor));
chk('ningún «sin salida» cuando un 7,0 alcanza',!malas.salida.length,corta(malas.salida));
chk('siempre responde si queda algo por rendir',!malas.sinDato.length,corta(malas.sinDato));
chk(`casi nunca pide de más (${mayores})`,mayores<necesarias*.005);

// ── Los casos que encontró, uno por uno ──
console.log('\n=== Casos concretos ===');
const caso=(evals,mas={})=>({evals:evals.map(([nombre,peso,x={}])=>({nombre,peso,...x})),grupos:[],conteo:[],...mas});
{ // Décimas en una evaluación de una sola nota que todavía no se rinde.
  const {r,con}=preparar('uc',caso([['Certamen 1',56],['Examen',44]]),[[3.8],[null]],{bonus:[{a:'Examen',suma:.3}]});
  chk('0,3 en el examen: pide 3,9, no 4,2',mostrada(r,4)===3.9&&con(3.9).cmp(4)>=0&&con(3.8).cmp(4)<0,String(mostrada(r,4)));
}
{ // Cambiar un control no mueve la final (sigue topada); cambiarlos todos, sí.
  const prog=caso([['Controles',40,{n:5,min:4,cap:3.9}],['Examen',60]],{reemplazo:{fuente:'Examen',destinos:['Controles'],todas:true}});
  const {r}=preparar('uc',prog,[[1.8,1,2.8,2.9,4],[5]]);
  chk('el examen reemplaza todos los controles bajos aunque uno solo no alcance: 5,0, no 3,9',finalApp(r)===5,String(finalApp(r)));
  const aplicados=g('calculoRamoConCompuertas')(r).reemplazosOptativosAplicados;
  chk('y dice cuáles reemplazó, sin repetir',new Set(aplicados.map(x=>x.destinoId)).size===aplicados.length&&aplicados.length===5);
}
{ // El mínimo mira la nota ya reemplazada también con casillas de distinto peso.
  const prog=caso([['Certamen 1',62,{n:2,pesosCasillas:[1.5,1],min:3.5,cap:3.9}],['Examen',38]],{reemplazo:{fuente:'Examen',destinos:['Certamen 1'],todas:false}});
  const {r}=preparar('uai',prog,[[3.2,2.9],[null]]);
  chk('un reemplazo salva el mínimo de casillas con distinto peso',mostrada(r,4)<=7,String(mostrada(r,4)));
}
{ // UAndes: lo que falta agregar también es presentación.
  const prog=caso([['Certamen 1',29.25],['Examen',41.5]],{grupos:[{evals:['Certamen 1'],min:3.5,cap:'self'}]});
  const {r,con}=preparar('uandes',prog,[[4.1],[6.5]]);
  chk('UAndes con parte sin agregar: no pide 1,0 si con 1,0 la final es 2,6',con(1).num()===2.6&&con(mostrada(r,4)).cmp(4)>=0,String(mostrada(r,4)));
}
{ // Y el requisito propio sigue siendo solo de las evaluaciones que se eligieron.
  const prog=caso([['Certamen 1',27.25,{n:2}],['Examen',45.5]],{grupos:[{evals:['Certamen 1'],min:4,cap:3.9}]});
  const {r,con}=preparar('uandes',prog,[[3.7,null],[4.83]]);
  chk('UAndes con parte sin agregar: el mínimo propio de un certamen pide 4,2, no 4,1',con(4.1).num()===3.9&&con(4.2).cmp(4)>=0&&mostrada(r,4)===4.2,String(mostrada(r,4)));
}
{ // «Sin aproximar» manda aunque la regla también traiga decimales.
  const prog=caso([['Certamen 1',2.5],['Certamen 2',33.5,{n:3}],['Examen',64]],{grupos:[{evals:['Certamen 1','Certamen 2'],min:4,cap:3.9,exacto:true,decimales:2}]});
  const {r,con}=preparar('uai',prog,[[4.4],[null,null,6.1],[4.2]]);
  chk('un mínimo sin aproximar no acepta 3,996 por 4,0: pide 3,0, no 2,9',con(2.9).num()===3.9&&mostrada(r,4)===3,String(mostrada(r,4)));
}
{ // Un promedio justo en el mínimo exime aunque llegue como 5,499999999999999.
  const r={id:'x',nombre:'Sintético',origen:null,seccion:1,gates:[],categorias:[5.2,6.2,5.5,5.4,5.2].map((valor,i)=>({id:'c'+i,nombre:'Prueba '+i,peso:16,directNota:true,notas:[{id:'n'+i,valor,peso:1}]})).concat({id:'ex',nombre:'Examen',peso:20,directNota:true,notas:[]})};
  const regla={evaluacion:'Examen',segun:r.categorias.slice(0,5).map(c=>c.nombre),min:5.5,ignoraDescartes:true};
  const crear=min=>g('gh_crearCalculoRamo')({normName:g('normName'),copiarRecuperativo:()=>null,tenant:()=>'uc',ramos:()=>[r],definicionPresetDelRamo:()=>({evals:[],eximicion:{...regla,min}})});
  const exacto=pond([5.2,6.2,5.5,5.4,5.2].map(v=>[f(v),f(16)]));
  chk('5,5 justo cumple el 5,5 que exime',exacto.num()===5.5&&crear(5.5).estadoEximicion(r).activa===true);
  chk('y 5,5 no cumple 5,51',crear(5.51).estadoEximicion(r).activa===false);
}
{ // El programa de una sección trae sus reglas también desde otra carrera.
  g(`PRESETS_UC['Sintético por sección']={sigla:'SYN101',coordinado:false,porSeccion:{3:{evals:[['Prueba 1',30],['Prueba 2',30],['Examen',40]],eximicion:{evaluacion:'Examen',segun:['Prueba 1','Prueba 2'],min:5.5,ignoraDescartes:true},bonus:[{id:'ayu',a:'final',entrada:'decimas',max:3}]}}};`);
  const ramo=(carrera,mas={})=>({id:'s',nombre:'Sintético por sección',sigla:'SYN101',seccion:3,creditos:10,color:'#888888',origen:{tenant:'uc',carrera},gates:[],bonusIngresado:{ayu:3},
    categorias:[['Prueba 1',30,6],['Prueba 2',30,6],['Examen',40,null]].map(([nombre,peso,v],i)=>({id:'k'+i,nombre,peso,directNota:true,notas:v===null?[]:[{id:'m'+i,nombre,valor:v,peso:1}]})),...mas});
  const abrir=r=>g('normalize')({tenant:'uc',carrera:r.origen.carrera,ramos:[r]}).ramos[0];
  const claves=['ING-PC','OTRA'].map(c=>{const r=abrir(ramo(c));return JSON.stringify([!!g('estadoEximicion')(r)?.activa,(r.bonus||[]).length,g('ramoAvg')(r)]);});
  chk('la misma sección calcula igual en su carrera y en otra',claves[0]===claves[1]&&claves[0]==='[true,1,6.3]',claves.join(' ≠ '));
  const sin=r=>g('estadoEximicion')(abrir(r))===null;
  chk('otra sección, otra sigla o ponderaciones cambiadas no reciben esas reglas',sin(ramo('OTRA',{seccion:4}))&&sin(ramo('OTRA',{sigla:'SYN202'}))&&
    sin(ramo('OTRA',{categorias:ramo('OTRA').categorias.map((c,i)=>({...c,peso:[20,40,40][i]}))})));
}

console.log('\n=== Ramo con laboratorio vinculado ===');
{
  const fallas=[];let n=0;
  for(let i=0;i<500;i++){
    const notaV=()=>Math.round((2.5+rnd()*4)*10)/10,p=uno([20,30,40]),min=prob(.6)?4:null;
    const catedra=caso([['Certamen 1',60],['Certamen 2',40]]),lab=caso([['Informe',50],['Controles',50]]);
    const a=[[notaV()],[prob(.5)?null:notaV()]],b=[[notaV()],[prob(.3)?null:notaV()]];
    const x=preparar('uc',catedra,a),y=preparar('uc',lab,b);
    Object.assign(x.r,{id:'cat',aporta:{ramo:'Laboratorio sintético',peso:p,...(min?{min}:{})}});
    Object.assign(y.r,{id:'lab',nombre:'Laboratorio sintético'});S.ramos=[x.r,y.r];
    const parte=(prog,ns,v)=>mejorFinal(prog,new Map(prog.evals.map((e,k)=>[e.nombre,ns[k].map(z=>z??v)])),'uc',[]).v;
    const con=v=>{const q=parte(catedra,a,v),w=parte(lab,b,v);
      return (min&&(q.aprox(1).cmp(min)<0||w.aprox(1).cmp(min)<0)?menor(q,w):pond([[q,f(100-p)],[w,f(p)]])).aprox(1);};
    n++;
    if(!a.concat(b).flat().includes(null)){if(Math.abs(finalApp(x.r)-con(1).num())>1e-9)fallas.push('final '+JSON.stringify({p,min,a,b}));continue;}
    const pide=mostrada(x.r,4);
    if(pide===null||(pide>7?con(7).cmp(4)>=0:con(pide).cmp(4)<0))fallas.push(`pide ${pide} `+JSON.stringify({p,min,a,b}));
  }
  chk(`${n} pares de cátedra y laboratorio`,!fallas.length,corta(fallas));
}

console.log('\n=== Promedio del semestre ===');
{
  const fallas=[];
  for(let i=0;i<300;i++){
    const conCreditos=prob(.7),datos=Array.from({length:ent(1,6)},(_,k)=>({k,cr:uno([5,8,10,12]),ns:[ent(20,70)/10,ent(20,70)/10],w:ent(1,99)}));
    S.tenant='uc';
    const ramos=datos.map(({k,cr,ns,w})=>({...ramoDe(caso([['Certamen 1',w],['Examen',100-w]])),id:'g'+k,nombre:'Sintético '+k,...(conCreditos?{creditos:cr}:{creditos:null})}));
    ramos.forEach((r,k)=>r.categorias.forEach((c,j)=>c.notas.push({id:`q${k}${j}`,nombre:'n',valor:datos[k].ns[j],peso:1})));
    S.ramos=ramos;
    // La universidad promedia las notas finales, que ya van a la décima.
    const real=pond(datos.map(({cr,ns,w})=>[pond([[f(ns[0]),f(w)],[f(ns[1]),f(100-w)]]).aprox(1),f(conCreditos?cr:1)]));
    if(Math.abs(g('gpa')(ramos)-real.num())>1e-9)fallas.push(`es ${real.num()} y da ${g('gpa')(ramos)}: ${JSON.stringify(datos)}`);
  }
  chk('300 semestres cerrados',!fallas.length,corta(fallas));
}

console.log('\n=== Programas que llevan sus partes a un decimal ===');
{
  const evals=[['Prueba 1',20],['Prueba 2',28],['Examen',32],['Tarea 1',6],['Tarea 2',14]],pruebas=['Prueba 1','Prueba 2','Examen'],tareas=['Tarea 1','Tarea 2'];
  ctx.__cercano={sigla:'SYN301',creditos:10,evals,redondeo:{grupos:[{evals:pruebas},{evals:tareas}]}};
  ctx.__corta={sigla:'SYN302',creditos:10,evals,redondeo:{final:'truncar',grupos:[{evals:pruebas,modo:'truncar'}]}};
  g("PRESETS_UC['Sintético cercano']=__cercano;PRESETS_UC['Sintético corta']=__corta;");
  const fallas=[];let n=0;
  for(let i=0;i<1200;i++){
    const nombre=i%2?'Sintético corta':'Sintético cercano',def=i%2?ctx.__corta:ctx.__cercano,modo=def.redondeo.final||null;
    const prog=caso(evals,{redondeo:def.redondeo}),centro=3+rnd()*2,sin=uno([0,0,.3,.6]);
    const notas=evals.map(()=>[prob(sin)?null:Math.max(1,Math.min(7,Math.round((centro+(rnd()-.5)*3)*10)/10))]);
    const {r,con}=preparar('uc',prog,notas);
    Object.assign(r,{nombre,sigla:def.sigla,origen:{tenant:'uc',carrera:'ING-PC'}});
    const real=v=>oficial(mejorFinal(prog,new Map(evals.map(([k],j)=>[k,notas[j].map(x=>x??v)])),'uc',[]),'uc',modo);
    n++;
    if(!notas.flat().includes(null)){if(Math.abs(finalApp(r)-real(1).num())>1e-9)fallas.push(`${nombre}: es ${real(1).num()} y da ${finalApp(r)} ${JSON.stringify(notas)}`);continue;}
    const pide=mostrada(r,4);
    if(pide===null||(pide>7?real(7).cmp(4)>=0:real(pide).cmp(4)<0||pide>1&&real(Math.round(pide*10-1)/10).cmp(4)>=0))fallas.push(`${nombre}: pide ${pide} ${JSON.stringify(notas)}`);
  }
  chk(`${n} ramos con ese redondeo, final y nota necesaria`,!fallas.length,corta(fallas));
  const armar=mas=>{const {r}=preparar('uc',caso(evals),[[4.4],[4.4],[4.5],[3],[3]]);return Object.assign(r,{nombre:'Sintético corta',sigla:'SYN302',origen:{tenant:'uc',carrera:'ING-PC'}},mas);};
  chk('la elección de la persona manda sobre el programa',g('modoRedondeoFinal')(armar())==='truncar'&&g('modoRedondeoFinal')(armar({redondeoFinal:'normal'}))==='normal');
  const cambiado=armar();cambiado.categorias[0].peso=25;cambiado.categorias[1].peso=23;
  chk('con las ponderaciones cambiadas no rige',g('modoRedondeoFinal')(cambiado)===null);
  const guardado=g('normalize')({tenant:'uc',carrera:'ING-PC',ramos:[armar()]}).ramos[0];
  chk('la regla viaja en el ramo para el conector y no toca notas',guardado.redondeoPrograma?.final==='truncar'&&guardado.redondeoPrograma.pauta.length===5&&guardado.categorias[0].notas[0].valor===4.4);
}

console.log('\n=== Ausencias justificadas ===');
{
  const fallas=[];let n=0;
  const evals=[['Prueba 1',20],['Prueba 2',25],['Controles',15],['Examen',40]],prog=caso(evals);
  for(let i=0;i<1500;i++){
    const tipo=uno(['reemplazo','traspaso','promedio']),pesos=prob(.3)?[30,25,5,40]:[20,25,15,40];
    const p=caso(evals.map(([k],j)=>[k,pesos[j]])),faltan=uno([['c0'],['c1'],['c0','c1']]);
    const notas=pesos.map((_,j)=>[faltan.includes('c'+j)?null:j>1&&prob(.35)?null:Math.round((2.5+rnd()*4)*10)/10]);
    if(tipo==='promedio'&&faltan.length>1)continue;
    const {r}=preparar('uc',p,notas);
    r.reglasAusenciaJustificada={reemplazos:[],traspasos:[],promedios:[],reemplazosCasilla:[],
      ...(tipo==='reemplazo'?{reemplazos:[{desdeId:'c0',haciaId:'c3'},{desdeId:'c1',haciaId:'c3'}]}:tipo==='traspaso'?{traspasos:[{desdeId:'c0',haciaId:'c3'},{desdeId:'c1',haciaId:'c3'}]}
        :{promedios:[{desdeId:'c0',deIds:['c1','c2']},{desdeId:'c1',deIds:['c0','c2']}]})};
    r.ausenciasJustificadas=faltan.slice();
    const con=v=>{
      const x=notas.map(([y],j)=>faltan.includes('c'+j)?null:f(y??v)),w=pesos.map(f);let filas;
      if(tipo==='reemplazo')filas=x.map((y,j)=>[y||x[3],w[j]]);
      else if(tipo==='promedio'){const j=x.indexOf(null),otra=j?0:1,m=pond([[x[otra],w[otra]],[x[2],w[2]]]);filas=x.map((y,k)=>[y||m,w[k]]);}
      else{
        // Lo que falta se va al examen, que no pasa de 75 %; el resto lleva un 1,0.
        const suma=faltan.reduce((s,id)=>s.mas(w[+id[1]]),w[3]),tope=suma.cmp(75)>0?f(75):suma;
        filas=[...x.flatMap((y,j)=>y&&j<3?[[y,w[j]]]:[]),[x[3],tope],[f(1),suma.menos(tope)]];
      }
      return pond(filas).aprox(1);
    };
    n++;
    const quedan=notas.some(([y],j)=>y===null&&!faltan.includes('c'+j)),dato=()=>JSON.stringify({tipo,pesos,notas});
    if(!quedan){if(Math.abs(finalApp(r)-con(1).num())>1e-9)fallas.push(`final es ${con(1).num()} y da ${finalApp(r)} ${dato()}`);continue;}
    const pide=mostrada(r,4);
    if(pide===null||(pide>7?con(7).cmp(4)>=0:con(pide).cmp(4)<0))fallas.push(`pide ${pide}, con 7 queda ${con(7).num()} ${dato()}`);
  }
  chk(`${n} ramos con ausencias que se reemplazan, traspasan o promedian`,!fallas.length,corta(fallas)+` (${fallas.length})`);
}

console.log('\n=== Recuperativo ===');
{
  const fallas=[];
  for(let i=0;i<800;i++){
    const w=ent(20,80),a=ent(28,48)/10,b=ent(28,48)/10,declara=uno([null,'aprobado','reprobado']);
    const {r,con}=preparar('uc',caso([['Certamen 1',w],['Examen',100-w]]),[[a],[b]]);
    Object.assign(r,{recuperativo:{min:3.6,max:3.9,nota:4},...(declara?{recuperativoRendido:declara}:{})});
    const final=con(1),da=final.cmp(3.6)>=0&&final.cmp(3.9)<=0,real=da&&declara==='aprobado'?4:final.num();
    const e=g('estadoRecuperativo')(r);
    if(Math.abs(finalApp(r)-real)>1e-9||(e.motivo==='pendiente')!==(da&&!declara))fallas.push(JSON.stringify({w,a,b,declara,real,app:finalApp(r),motivo:e.motivo}));
  }
  chk('800 notas finales con y sin recuperativo',!fallas.length,corta(fallas));
}

console.log('\n=== Calculadoras públicas ===');
{
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','calculadoras.js'),'utf8'),ctx);
  const C=g('GHCalc'),malos={examen:[],promedio:[],puntaje:[]};
  for(let i=0;i<4000;i++){
    const u=uno(['','uandes','udd','uai','uc']),peso=ent(5,60),meta=prob(.7)?4:uno([4.5,5,6]),minimo=!u&&prob(.3)?uno([3,3.5,4]):null;
    // La presentación puede venir de la lista de notas, con todos sus decimales.
    const partes=[[ent(15,65)/10,ent(1,40)],[ent(15,65)/10,ent(1,40)]].map(([nota,p])=>({nombre:'n',nota,peso:p}));
    const exacta=pond(partes.map(x=>[f(x.nota),f(x.peso)])),v=C.promedio(partes);
    if(Math.abs(v-exacta.num())>1e-9)malos.promedio.push(JSON.stringify(partes));
    const r=C.examen({presentacion:v,peso,u,meta,minimo}),regla=reglas(u);
    const final=e=>{let x=pond([[exacta,f(100-peso)],[f(e),f(peso)]]);
      if(u==='udd'&&f(e).cmp(3)<0)x=f(e);
      if(minimo&&f(e).cmp(minimo)<0)x=menor(x,f(3.9));
      return regla.oficial(x);};
    const sinDerecho=u==='uandes'&&exacta.cmp(3)<0,dato=()=>JSON.stringify({u,peso,meta,minimo,partes,app:{necesaria:r.necesaria,alcanza:r.alcanza,sinDerecho:r.sinDerecho}});
    if(r.sinDerecho!==sinDerecho)malos.examen.push('derecho a examen '+dato());
    else if(!sinDerecho){
      if(r.alcanza!==(final(7).cmp(meta)>=0))malos.examen.push('alcanza '+dato());
      else if(r.alcanza&&(final(r.necesaria).cmp(meta)<0||r.necesaria>1&&final(Math.round(r.necesaria*10-1)/10).cmp(meta)>=0))malos.examen.push('necesaria '+dato());
      const e=ent(10,70)/10;if(Math.abs(r.final(e)-final(e).num())>1e-9)malos.examen.push(`final con ${e} es ${final(e).num()} y da ${r.final(e)} `+dato());
    }
    // Puntaje a nota: dos rectas que se juntan en la nota de aprobación.
    const total=ent(1,120)/(prob(.2)?2:1),pts=Math.min(total,ent(0,total*2)/2),ex=uno([50,60,55,70,33]),truncar=prob(.3),corte=f(total).por(ex).div(100);
    const cruda=f(pts).cmp(corte)<0?f(1).mas(f(3).por(pts).div(corte)):f(4).mas(f(3).por(f(pts).menos(corte)).div(f(total).menos(corte)));
    const real=(truncar?cruda.trunca(1):cruda.aprox(1)).num(),da=g('gh_notaDesdePuntaje')(pts,total,{exigencia:ex/100,truncar}).nota;
    if(Math.abs(real-da)>1e-9)malos.puntaje.push(`${pts}/${total} al ${ex} % es ${real} y da ${da}`);
  }
  chk('nota-examen: derecho a examen, nota necesaria y final',!malos.examen.length,corta(malos.examen)+` (${malos.examen.length})`);
  chk('promedio',!malos.promedio.length,corta(malos.promedio));
  chk('calculadora de puntaje a nota',!malos.puntaje.length,corta(malos.puntaje));
}

console.log(`\n✅ ${ok}   ❌ ${bad}`);
if(bad)process.exit(1);
