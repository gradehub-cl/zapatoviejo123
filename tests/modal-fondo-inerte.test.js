// Con la hoja abierta, el resto de la página queda inerte (VoiceOver no puede
// salirse de la hoja con gestos), salvo el aviso y la confirmación, que se
// abre encima. Al cerrar, todo vuelve a como estaba, sin pisar lo que ya era
// inerte por otro motivo (el Wrapped).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync(__dirname+'/../app.js','utf8');
function nodo(tagName,id,hijos=[]){
  const n={tagName,id,inert:false,parentElement:null,children:hijos,
    contains(o){for(let x=o;x;x=x.parentElement)if(x===n)return true;return false;}};
  hijos.forEach(h=>{h.parentElement=n;});return n;
}
const modal=nodo('DIV','modal'),toast=nodo('DIV','toast'),confirm=nodo('DIV','confirm-overlay');
const home=nodo('DIV','screen-home'),ramo=nodo('DIV','screen-ramo'),script=nodo('SCRIPT','');
const wrappedYaInerte=nodo('DIV','otra-capa');wrappedYaInerte.inert=true;
const appDiv=nodo('DIV','app',[home,ramo,modal,toast,confirm,wrappedYaInerte]);
const landing=nodo('DIV','landing');
const body=nodo('BODY','',[landing,script,appDiv]);
const document={body,getElementById:id=>({modal,toast,'confirm-overlay':confirm})[id]};
const ctx={document};vm.createContext(ctx);
vm.runInContext('let _fondoInerteModal=null;',ctx);
const i=app.indexOf('function fondoInerteModal(');
assert.ok(i>0,'existe fondoInerteModal');
vm.runInContext(app.slice(i,app.indexOf('\n}',i)+2),ctx);
vm.runInContext('fondoInerteModal(true)',ctx);
assert.equal(home.inert,true,'las pantallas quedan inertes');
assert.equal(ramo.inert,true);
assert.equal(landing.inert,true,'la landing también');
assert.equal(modal.inert,false,'la hoja no');
assert.equal(toast.inert,false,'el aviso se sigue leyendo');
assert.equal(confirm.inert,false,'la confirmación se abre encima de la hoja');
assert.equal(script.inert,false,'los scripts no se tocan');
assert.equal(appDiv.inert,false,'el contenedor de la hoja no se marca');
vm.runInContext('fondoInerteModal(true)',ctx); // abrir otra hoja encima no duplica
vm.runInContext('fondoInerteModal(false)',ctx);
assert.equal(home.inert,false,'al cerrar vuelve todo');
assert.equal(landing.inert,false);
assert.equal(wrappedYaInerte.inert,true,'lo que ya era inerte sigue inerte');
console.log('OK: fondo inerte con la hoja abierta, aviso y confirmación libres, y se restaura al cerrar');
