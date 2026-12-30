// Al abrir una hoja el foco entra a ella y, si cambia de paso sin openModal(),
// sigue teniendo nombre: VoiceOver anunciaba nada, o un título que ya no existe.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync(__dirname+'/../app.js','utf8'),css=fs.readFileSync(__dirname+'/../styles.css','utf8');
const body={},clases=new Set();
const nodo=()=>({id:'',isConnected:true,focos:0,focus(o){this.focos++;assert.equal(o.preventScroll,true);document.activeElement=this;}});
let titulo=null;
const hoja=Object.assign(nodo(),{attrs:{},dentro:[],setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},contains(n){return n===this||this.dentro.includes(n);}});
const contenido={querySelector:()=>titulo,querySelectorAll:()=>[]};
const modal={classList:{add:c=>clases.add(c),remove:c=>clases.delete(c),contains:c=>clases.has(c)}};
const document={activeElement:body,body,getElementById:id=>({modal,'modal-content':contenido})[id]||null,querySelector:s=>s==='.modal-sheet'?hoja:null};
const ctx={document,console,setTimeout};vm.createContext(ctx);
vm.runInContext('let _quienAbrioModal=null,_fondoInerteModal=null,_nombreHoja="";',ctx);
for(const n of ['etiquetarCamposDelModal','fondoInerteModal','nombrarHoja','enfocarHoja','revisarNombreHoja','openModal']){
  const i=app.indexOf('\nfunction '+n+'(');assert.ok(i>0,'existe '+n);
  vm.runInContext(app.slice(i,app.indexOf('\n}',i)+2),ctx);
}
const run=s=>vm.runInContext(s,ctx),pon=(texto,id='')=>{titulo={id,textContent:texto};};

const boton=nodo();document.activeElement=boton;pon('Beto Ejemplo','ficha');run('openModal()');
assert.equal(document.activeElement,hoja,'el foco entra a la hoja');
assert.equal(hoja.tabIndex,-1,'la hoja no queda en el orden del Tab');
assert.equal(hoja.attrs['aria-labelledby'],'ficha');

// Cambia de paso sin openModal(): el botón tocado desaparece y el foco cae al body.
document.activeElement=body;pon('Semana de Beto');run('revisarNombreHoja()');
assert.equal(hoja.attrs['aria-labelledby'],'modal-titulo','el nombre apunta al título nuevo');
assert.equal(titulo.id,'modal-titulo');
assert.equal(document.activeElement,hoja,'el paso nuevo recibe el foco');

// Repintar el mismo paso no lleva a VoiceOver al principio, pero sí repone el nombre.
let antes=hoja.focos;document.activeElement=body;pon('Semana de Beto');run('revisarNombreHoja()');
assert.equal(hoja.focos,antes,'el mismo título no vuelve a enfocar');
assert.equal(titulo.id,'modal-titulo','el título repintado conserva el nombre');

// Lo que la hoja ya enfocó no se toca: un campo en que se está escribiendo.
const campo=nodo();hoja.dentro.push(campo);document.activeElement=campo;pon('Agregar amigo');
run('revisarNombreHoja()');run('openModal()');
assert.equal(document.activeElement,campo,'no le quita el foco a un campo de la hoja');

// Cerrada, una escritura tardía no roba el foco.
clases.delete('open');antes=hoja.focos;document.activeElement=body;pon('Tarde');run('revisarNombreHoja()');
assert.equal(hoja.focos,antes,'con la hoja cerrada no hace nada');
assert.match(app,/new MutationObserver\(revisarNombreHoja\)[.]observe\(contenido,\{childList:true\}\)/);
assert.match(css,/[.]modal-sheet:focus\{outline:none;\}/);
console.log('OK: la hoja recibe el foco al abrirse y conserva su nombre al cambiar de paso');
