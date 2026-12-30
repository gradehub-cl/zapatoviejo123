// Cuando a una hoja le llega lo que estaba cargando cambia de alto: el borde se
// desliza desde donde estaba, no salta. Y las ponderaciones de semestres
// anteriores se piden todas a la vez, no una después de la otra.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const src=leer('src/render-main/movimiento-listas.js');

const hoja={offsetHeight:0,bottom:800,hechas:[],activa:false,animate(c,o){this.hechas.push({c,o});},contains:()=>hoja.activa,getBoundingClientRect:()=>({bottom:hoja.bottom})};
let abierta=false,reducido=false,avisar;
const ctx={parseFloat,Math,innerHeight:800,
  ResizeObserver:function(f){avisar=f;this.observe=()=>{};},
  document:{documentElement:{},activeElement:{matches:()=>true},getElementById:()=>({classList:{contains:()=>abierta},querySelector:()=>hoja})},
  getComputedStyle:()=>({backgroundColor:'#fff',getPropertyValue:()=>'220ms'}),movimientoReducido:()=>reducido};
vm.createContext(ctx);vm.runInContext(src,ctx);
const alto=h=>{hoja.offsetHeight=h;avisar();return hoja.hechas.splice(0);};
assert.equal(alto(300).length,0,'cerrada no se mueve');
abierta=true;
assert.equal(alto(300).length,0,'al abrir manda la subida de siempre');
let [a]=alto(500);
assert.equal(a.c[0].transform,'translateY(200px)','crece desde donde estaba el borde');
assert.equal(a.c[1].transform,'translateY(0px)');
assert.equal(a.o.composite,'add','se suma a la hoja que todavía sube');
[a]=alto(200);
assert.equal(a.c[0].transform,'translateY(-300px)');
assert.match(a.c[0].boxShadow,/0 300px 0 0 #fff/,'al achicarse no queda un hueco abajo');
assert.equal(alto(204).length,0,'unos píxeles no se animan');
hoja.activa=true;assert.equal(alto(400).length,0,'escribiendo no se mueve');hoja.activa=false;
ctx.innerHeight=500;assert.equal(alto(300).length,0,'el teclado o girar el teléfono no se animan');
reducido=true;assert.equal(alto(500).length,0,'con movimiento reducido, nada');reducido=false;
hoja.bottom=400;[a]=alto(300);
assert.equal(a.c[0].transform,'translateY(-100px)','centrada en computador se corre la mitad');

(async()=>{
  const s=leer('src/app/pauta-sugerida.js'),i=s.indexOf('async function buscarSemestreAnterior'),j=s.indexOf('async function leerPautaSugerida',i);
  let enCurso=0,maximo=0;
  const filas={p1:[],p2:[{mio:true}],p3:[{mio:true}],p4:[]};
  const c={esVeranoSugerencia:()=>false,periodosAnterioresSugerencia:()=>['p1','p2','p3','p4'],semestreAnteriorPreferido:()=>null,
    leerFilasDistribucion:async({periodo})=>{maximo=Math.max(maximo,++enCurso);await new Promise(ok=>setTimeout(ok,periodo==='p2'?20:1));enCurso--;return {filas:filas[periodo],completas:true};}};
  vm.createContext(c);vm.runInContext(s.slice(i,j),c);
  const r=await vm.runInContext("buscarSemestreAnterior({periodo:'p0'})",c);
  assert.equal(maximo,4,'los cuatro semestres a la vez');
  assert.equal(r.periodo,'p2','manda el más nuevo con tu profe, no el que llegó primero');
  console.log('OK: la hoja se desliza al cambiar de alto y los semestres se piden juntos');
})();
