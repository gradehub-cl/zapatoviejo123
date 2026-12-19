// Admin · Clases: con 1 la campaña dice «1 día» y las cifras «persona distinta»
// / «día cobrado», no «1 días» ni «1 · personas distintas». Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={console,Intl,Date,Math,Number,String,Object,Array,JSON,Promise,
 esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])),
 document:{getElementById:()=>null,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]},
 detallesClase:()=>[],precioClase:()=>'$15.000',formatoClase:()=>'Online',pesosClase:n=>'$'+n,
 capturarProfeDeUrl(){},mostrarContextoInvitacionProfesor(){},window:{},localStorage:{getItem:()=>null,setItem(){}}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','profesor.js'),'utf8'),ctx,{filename:'profesor.js'});
const {revisionAdminAnuncioHTML,cifrasSimplesAdminHTML}=vm.runInContext('({revisionAdminAnuncioHTML,cifrasSimplesAdminHTML})',ctx);

const anuncio=extra=>({id:'a1',titulo:'Clase sintética',tenant:'uc',ramos_siglas:['TEST100'],precio_clp:15000,criterios:{},...extra});
const prof={nombre:'Profesor sintético'};

const uno=revisionAdminAnuncioHTML(anuncio({configuracion_campana:{dias:1,tope_clp:1000,inicio:'2026-12-20'}}),prof);
assert.match(uno,/1 día ·/);
assert.doesNotMatch(uno,/1 días/);
const diez=revisionAdminAnuncioHTML(anuncio({configuracion_campana:{dias:10,tope_clp:1000,inicio:'2026-12-20'}}),prof);
assert.match(diez,/10 días ·/);

const cifras1=cifrasSimplesAdminHTML(anuncio({campana:{vistas:1,aperturas:0,contactos:0,dias_cobrados:1}}));
assert.match(cifras1,/<small>persona distinta<\/small>/);
assert.match(cifras1,/<small>día cobrado<\/small>/);
assert.doesNotMatch(cifras1,/personas distintas|días cobrados/);
const sinVistas=cifrasSimplesAdminHTML(anuncio({campana:{vistas:0,aperturas:1,contactos:1,dias_cobrados:0}}));
assert.equal((sinVistas.match(/<small>persona<\/small>/g)||[]).length,2);
assert.match(sinVistas,/<small>días cobrados<\/small>/);
const cifras5=cifrasSimplesAdminHTML(anuncio({campana:{vistas:5,aperturas:2,contactos:1,dias_cobrados:3}}));
assert.match(cifras5,/<small>personas distintas<\/small>/);
assert.match(cifras5,/<small>días cobrados<\/small>/);
const nulas=cifrasSimplesAdminHTML(anuncio({campana:{vistas:null,aperturas:null,contactos:null,dias_cobrados:null}}));
assert.match(nulas,/personas distintas/);
assert.match(nulas,/días cobrados/);
console.log('admin-campana-un-dia: OK');
