// Las calculadoras públicas (/nota-examen, /promedio y las tablas de
// /calculadora). Lo que no puede pasar: decir una nota menor a la que hace
// falta, o que la tabla escrita en el HTML se separe del motor.
const fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
Object.assign(globalThis,require('../engine.js'));
require('../calculadoras.js');
const G=globalThis.GHCalc;
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

console.log('\n=== Casos hechos a mano ===');
let r=G.examen({presentacion:3.8,peso:30});
chk('3,8 con examen de 30%: necesita 4,3 y con 4,2 queda en 3,9',r.necesaria===4.3&&r.final(4.3)===4&&r.final(4.2)===3.9);
r=G.examen({presentacion:2,peso:30});
chk('2,0 con examen de 30%: no alcanza ni con 7,0',!r.alcanza&&r.final(7)===3.5);
r=G.examen({presentacion:6,peso:30});
chk('6,0 con examen de 30%: aprueba con un 1,0',r.necesaria===1&&r.final(1)===4.5);
r=G.examen({presentacion:6,peso:30,u:'udd'});
chk('UDD (art. 37): con 6,0 igual necesita 3,0, y con 2,0 la final es 2,0',r.necesaria===3&&r.final(2)===2);
r=G.examen({presentacion:2.9,peso:50,u:'uandes'});
chk('UAndes (art. 27): con 2,9 de presentación no da examen',r.sinDerecho&&!r.alcanza);
{ // La suma de abajo llega como 2,9999999999999996: es un 3,0 justo.
  const justo=(2.3*6+3.3*14)/20,x=G.examen({presentacion:justo,peso:34,u:'uandes'});
  chk('UAndes (art. 27): un 3,0 justo que llega con error de punto flotante sí da examen',justo<3&&!x.sinDerecho&&x.alcanza&&x.necesaria===5.8,JSON.stringify([justo,x.sinDerecho,x.necesaria]));
}
r=G.examen({presentacion:3,peso:50,u:'uandes'});
chk('UAndes (art. 22): 3,945 ya es 4,0',!r.sinDerecho&&r.necesaria===4.9&&r.final(4.9)===4);
r=G.examen({presentacion:5.5,peso:30,minimo:4});
chk('con mínimo 4,0 en el examen no basta el promedio: bajo eso queda en 3,9 o menos',r.necesaria<=4&&r.necesaria>=3.9&&r.final(3)<4);

console.log('\n=== La nota necesaria es la menor que alcanza ===');
let casos=0,malos=[];
for(const u of [null,'uc','uchile','uai','uandes','udd','udp'])for(let p=10;p<=70;p+=1)for(const peso of [15,25,30,33,40,50,60])for(const meta of [4,5.5])for(const minimo of [null,3.5]){
  const x=G.examen({presentacion:p/10,peso,u,meta,minimo});
  if(x.sinDerecho)continue;
  let menor=null;
  for(let e=10;e<=70&&menor===null;e++)if(x.final(e/10)>=meta-1e-9)menor=e/10;
  casos++;
  if((x.alcanza?x.necesaria:null)!==menor)malos.push([u,p/10,peso,meta,minimo,x.necesaria,menor]);
}
chk(`en ${casos} casos coincide con probar todas las notas de 1,0 a 7,0`,!malos.length);
if(malos.length)console.log(malos.slice(0,5));

console.log('\n=== Promedio ponderado ===');
chk('4,2, 5,5 y 6,5 con 10, 10 y 5 créditos: 5,18 y se muestra 5,2',Math.abs(G.promedio([{nombre:'a',nota:4.2,peso:10},{nombre:'b',nota:5.5,peso:10},{nombre:'c',nota:6.5,peso:5}])-5.18)<1e-9&&G.oficial(5.18)===5.2);
chk('una fila sin nota o sin peso no cuenta',G.promedio([{nombre:'a',nota:5,peso:40},{nombre:'b',nota:null,peso:60},{nombre:'c',nota:2,peso:null}])===5);
chk('sin filas completas no hay promedio',G.promedio([{nombre:'a',nota:null,peso:10}])===null);

console.log('\n=== Cómo se escribe una nota ===');
chk('4,5 · 4.5 · 45 son lo mismo',[G.nota('4,5'),G.nota('4.5'),G.nota('45')].every(n=>n===4.5));
chk('8, 0,5, 71 y letras no son notas',['8','0,5','71','x',''].every(t=>Number.isNaN(G.nota(t))));

console.log('\n=== Las tablas del HTML salen del motor ===');
for(const [f,texto] of Object.entries(require('../bin/tablas-publicas.js').paginas()))
  chk(f+' está al día (si falla: node bin/tablas-publicas.js)',texto===leer(f));

console.log('\n=== Las páginas ===');
for(const f of ['nota-examen.html','promedio.html']){
  const h=leer(f);
  const scripts=[...h.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]);
  chk(f+': solo motor, ayudas y GA; no carga la app',scripts.join()==='/ga/gtag.js,/engine.js?v=__ASSET_VERSION__,/calculadoras.js?v=__ASSET_VERSION__');
  chk(f+': no guarda nada en el teléfono',!/localStorage|sessionStorage/.test(h+leer('calculadoras.js')));
  chk(f+': los eventos no llevan notas',[...h.matchAll(/gtag\('event'[^;]*/g)].length===0&&/medirSalida/.test(h));
  chk(f+': un solo h1',(h.match(/<h1/g)||[]).length===1);
  const fuentes=[...h.matchAll(/<p class="fuente">[\s\S]*?<\/p>/g)].map(m=>m[0]);
  chk(f+': cada regla enlaza su fuente oficial por https',fuentes.length>=4&&fuentes.every(x=>/href="https:\/\//.test(x)&&!/href="http:/.test(x)));
  const og=fs.readFileSync(path.join(raiz,'og-'+f.replace('.html','.png')));
  chk(f+': su tarjeta mide 1200×630 y pesa menos de 200 KB',og.readUInt32BE(16)===1200&&og.readUInt32BE(20)===630&&og.length<200000);
}
for(const f of ['nota-examen.html','promedio.html','calculadora.html'])
  chk(f+': las tres calculadoras se enlazan entre sí',['/nota-examen','/promedio','/calculadora'].every(u=>new RegExp('<nav aria-label="Calculadoras">[^\\n]*href="'+u+'"').test(leer(f))));

console.log('\n=== Páginas por universidad ===');
const {paginas:porU,UNIVERSIDADES}=require('../bin/paginas-u.js');
for(const [f,texto] of Object.entries(porU())){
  chk(f+' está al día (si falla: node bin/paginas-u.js)',fs.existsSync(path.join(raiz,f))&&texto===leer(f));
  chk(f+': la calculadora del examen la reconoce',leer('nota-examen.html').includes('<option value="'+f.slice(6,-5)+'">'));
  const og=fs.readFileSync(path.join(raiz,'og-'+f.replace('.html','.png')));
  chk(f+': su tarjeta mide 1200×630 y pesa menos de 200 KB',og.readUInt32BE(16)===1200&&og.readUInt32BE(20)===630&&og.length<200000);
}
chk('fuera de la UC, cada regla dice su artículo',Object.entries(UNIVERSIDADES).filter(([id])=>id!=='uc').every(([,u])=>[...u.reglas,...(u.novatos||[])].every(r=>/^arts?\. \d/.test(r[2]||''))));
chk('no aparece la palabra «pauta»',!/pauta/i.test(Object.values(porU()).join('')));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
