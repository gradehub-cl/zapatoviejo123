// En el carrusel, las pestañas que no se ven quedan inertes: VoiceOver,
// TalkBack y el Tab del teclado no se meten en ellas (WCAG 2.4.3 y 1.3.2).
// Con la ficha, el acceso o el onboarding encima, también la pestaña de abajo.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const clases=(...ini)=>{const s=new Set(ini);return {contains:c=>s.has(c),add:c=>s.add(c),remove:c=>s.delete(c)};};
const ids={},el=id=>ids[id]||(ids[id]={id,inert:false,classList:clases()});
const app={classList:clases('app','tab-mode')};
const ctx={console,document:{getElementById:el,querySelector:s=>s==='.app'?app:null,querySelectorAll:()=>[]}};
vm.createContext(ctx);const codigo=leer('app.js');
const desde=codigo.indexOf('const PANTALLAS_ENCIMA=');assert.ok(desde>0,'existe pantallasFueraInertes');
const pestanas=codigo.match(/const PESTANAS=\[[^\]]*\];/)[0];
vm.runInContext(`let _fondoInerteModal=null,currentTab='home';${pestanas}\n`+codigo.slice(desde,codigo.indexOf('\n}',codigo.indexOf('function pantallasFueraInertes('))+2),ctx);
const run=s=>vm.runInContext(s,ctx);
const inertes=()=>['home','stats','agenda','perfil'].filter(t=>el('screen-'+t).inert).join();
run("currentTab='home';pantallasFueraInertes()");
assert.equal(inertes(),'stats,agenda,perfil','solo Inicio queda al alcance');
run("currentTab='stats';pantallasFueraInertes()");
assert.equal(inertes(),'home,agenda,perfil','al cambiar, se mueve con la pestaña');
el('screen-ramo').classList.add('active');run('pantallasFueraInertes()');
assert.equal(inertes(),'home,stats,agenda,perfil','con la ficha encima, ninguna pestaña');
el('screen-ramo').classList.remove('active');run('pantallasFueraInertes()');
assert.equal(inertes(),'home,agenda,perfil','al volver de la ficha');
run('_fondoInerteModal=[]');el('screen-stats').inert=true;run('pantallasFueraInertes()');
assert.equal(el('screen-stats').inert,true,'con una hoja abierta no se pisa lo que dejó la hoja');
run('_fondoInerteModal=null');app.classList.remove('tab-mode');run('pantallasFueraInertes()');
assert.equal(inertes(),'','fuera del carrusel (display:none hace el trabajo) nada queda inerte');
// Cada pantalla es la región principal; las inertes no cuentan, así que hay una sola.
const html=leer('index.html');
for(const p of ['auth','onboard','reset','home','ramo','stats','agenda','amigos','perfil'])assert.match(html,new RegExp(`role="main" id="screen-${p}"`),p+' es región principal');
console.log('PASS pestañas inertes: carrusel, ficha encima, hoja abierta y región principal.');
