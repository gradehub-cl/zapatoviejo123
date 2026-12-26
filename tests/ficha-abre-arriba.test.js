// Todos los ramos se pintan en la misma pantalla: al abrir otro, la ficha parte
// arriba y no a la altura en que quedó el anterior.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const fuente=fs.readFileSync(path.join(__dirname,'../src/app/ficha-ausencias.js'),'utf8');
const inicio=fuente.indexOf('function openRamo('),fin=fuente.indexOf('\nfunction ',inicio+1);
const scroll={scrollTop:0};
const pantalla=(activa,hijo)=>{const c=new Set(activa?['active']:[]);return {classList:{add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x)},querySelector:()=>hijo||null};};
const pantallas={'screen-home':pantalla(true),'screen-stats':pantalla(),'screen-agenda':pantalla(),'screen-ramo':pantalla(false,scroll)};
const ctx=vm.createContext({currentRamoId:null,S:{ramos:[{id:'a'},{id:'b'}]},track(){},transicionNativa:(_,cambio)=>cambio(),renderRamo(){},document:{getElementById:id=>pantallas[id]}});
vm.runInContext(fuente.slice(inicio,fin),ctx);
const abrir=id=>vm.runInContext(`openRamo('${id}')`,ctx);
abrir('a');scroll.scrollTop=600;
abrir('a');assert.equal(scroll.scrollTop,600,'el mismo ramo, ya abierto, no se mueve');
abrir('b');assert.equal(scroll.scrollTop,0,'otro ramo abre arriba');
scroll.scrollTop=600;pantallas['screen-ramo'].classList.remove('active');
abrir('b');assert.equal(scroll.scrollTop,0,'volver a entrar al mismo ramo también abre arriba');
console.log('La ficha abre arriba: OK');
