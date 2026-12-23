// Al abrir se arma Inicio y nada más: Estadísticas y Agenda llegan después del
// primer cuadro (o al tiro si alguien las abre antes), y las listas del
// onboarding no se arman para quien ya lo terminó.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const nativa=leer('src/app/instalacion-nativa.js');
const bloque=nativa.slice(nativa.indexOf('const _pestanasSinPintar'),nativa.indexOf('function showMainApp(){'));
function montar({conCuadros=true}={}){
  const pintadas=[],plazos=[],cuadros=[];
  const ctx={Set,renderHome:()=>pintadas.push('home'),renderStats:()=>pintadas.push('stats'),renderAgenda:()=>pintadas.push('agenda'),
    setTimeout:(f,ms)=>plazos.push([f,ms])};
  if(conCuadros)ctx.requestAnimationFrame=f=>cuadros.push(f);
  vm.createContext(ctx);vm.runInContext(bloque,ctx);
  const cuadro=()=>cuadros.splice(0).forEach(f=>f());
  const plazo=ms=>{const i=plazos.findIndex(p=>p[1]===ms);assert.ok(i>=0,'había un plazo de '+ms);plazos.splice(i,1)[0][0]();};
  return {pintadas,plazos,cuadro,plazo,run:x=>vm.runInContext(x,ctx)};
}
let m=montar();m.run("pintarDespuesDeInicio(['stats','agenda'])");
assert.deepEqual(m.pintadas,[],'nada antes de Inicio');
m.cuadro();m.cuadro();assert.deepEqual(m.pintadas,[]);
m.plazo(60);assert.deepEqual(m.pintadas,['stats'],'una por vez');
m.plazo(60);assert.deepEqual(m.pintadas,['stats','agenda']);
m.plazo(1000);assert.deepEqual(m.pintadas,['stats','agenda'],'el respaldo no las repite');

m=montar();m.run("pintarDespuesDeInicio(['stats','agenda'])");m.plazo(1000);m.plazo(60);
assert.deepEqual(m.pintadas,['stats','agenda'],'en segundo plano no hay cuadros: parten igual');

m=montar();m.run("pintarDespuesDeInicio(['stats','agenda']);_pestanasSinPintar.delete('stats')");m.cuadro();m.cuadro();m.plazo(60);
assert.deepEqual(m.pintadas,['agenda'],'la que ya abrió showTab no se pinta de nuevo');
m=montar();m.run("pintarDespuesDeInicio(['stats','agenda']);pintarPestanasPendientes()");
assert.deepEqual(m.pintadas,['stats','agenda'],'al deslizar se pintan al tiro');
m=montar({conCuadros:false});m.run("pintarDespuesDeInicio(['home','stats'])");
assert.deepEqual(m.pintadas,['home','stats']);

const nav=leer('src/app/navegacion.js');
assert.match(nav,/_pestanasSinPintar\.delete\(tab\);\n\s*if\(tab==='home'\)renderHome\(\);/,'showTab la da por pintada');
assert.match(nav,/pintarPestanasPendientes\(\);\n\s*document\.querySelector\('\.app'\)\.classList\.add\('dragging'\)/);
assert.match(leer('src/app/actualizacion-y-carga-local.js'),/if\(!S\.onboardingDone\)\{initSemGrid\(\);renderTenantPick\(\);initCarreraGrid\(\);\}/);
const ob=leer('src/app/onboarding-flujo.js'),ini=ob.slice(ob.indexOf('function obIniciar(){'),ob.indexOf('function decidirOrdenOnboarding'));
for(const f of ['initCarreraGrid()','renderTenantPick()','obRender()'])assert.ok(ini.includes(f),'obIniciar arma '+f);
console.log('OK al abrir se arma solo Inicio; el resto llega después, sin repetir ni faltar');
