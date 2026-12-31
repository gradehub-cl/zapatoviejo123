// La carta que se dobla en avión: que los pliegues sean los de una hoja de verdad
// y que doblarse nunca cambie lo que pasa con la carta.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ctx=vm.createContext({movimientoReducido:()=>true,document:{createElement:()=>({getContext:()=>({})})}});
vm.runInContext(leer('src/render-main/carta-avion.js'),ctx);
const g=Math.PI/180,W=300,H=408,sectores=ctx.avionSectores(W,H);
const lugar=(s,lado,d,[a,b])=>{const m=ctx.avionMatriz(s,lado,d);return [0,3,6].map(i=>m[i]*a*lado+m[i+1]*b);};
const area=p=>Math.abs(p.reduce((t,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return t+x*v-u*y;},0))/2;

assert.ok(Math.abs(sectores.reduce((t,s)=>t+area(s.puntos),0)-W*H/2)<1e-6,'los sectores arman media hoja, sin hoyos ni encimes');
for(const s of sectores)for(const p of s.puntos){
  const quieta=lugar(s,1,[0,0,0],p);
  assert.ok(Math.hypot(quieta[0]-p[0],quieta[1]-p[1],quieta[2])<1e-9,'sin doblar, la hoja no se mueve');
  const plana=lugar(s,1,[1,1,0],p);
  assert.ok(Math.abs(plana[2])<1e-9,'con los dos pliegues queda plana');
  assert.ok(Math.atan2(plana[0],plana[1])<=22.5*g+1e-9||!s.dos&&!s.uno,'y con forma de punta');
  const izq=lugar(s,-1,[1,1,1],p),der=lugar(s,1,[1,1,1],p);
  assert.ok(Math.hypot(izq[0]+der[0],izq[1]-der[1],izq[2]-der[2])<1e-9,'las dos alas son iguales');
  // El papel no se estira en ningún momento.
  for(const d of [[.5,0,0],[1,.4,0],[1,1,.7]])assert.ok(Math.abs(Math.hypot(...lugar(s,1,d,p))-Math.hypot(...p))<1e-9,'el papel no se estira');
}
assert.strictEqual(ctx.cartaAvion({querySelector:()=>({})}),null,'con movimiento reducido no hay avión');

const envio=leer('src/render-main/carta-ramo-hojas.js'),css=leer('styles.css');
assert.match(envio,/nueva=rpc==='ramo_carta_guardar'&&!mia/,'solo vuela una carta nueva');
assert.ok(envio.indexOf('.rpc(rpc,')<envio.indexOf('avion.lista')&&envio.indexOf('avion.lista')<envio.indexOf('avion?.salir()'),'vuela recién cuando el servidor la recibió');
assert.match(envio,/avion\?\.volver\(\);enviar\.textContent=decia/,'si falla, se desdobla y se puede reenviar');
assert.match(css,/\.carta-avion\{[^}]*pointer-events:none/,'el avión nunca tapa un toque');
const llegada=leer('src/render-main/carta-avion.js').split('function cartaAterriza')[1];
assert.ok(!/avionTexto|texto:/.test(llegada),'al llegar no se muestra lo escrito antes de abrirla');
assert.ok(llegada.indexOf('vistas.includes(id)')<llegada.indexOf("add('carta-por-llegar')"),'cada carta aterriza una sola vez, y sin poder guardarlo no se esconde');
assert.match(envio,/if\(!leidas\)cartaAterriza/,'solo una carta sin abrir llega volando');
assert.match(css,/\.carta-por-llegar>\*\{opacity:0;\}/,'el sobre se puede tocar mientras llega');
console.log('carta-avion: todo OK');
