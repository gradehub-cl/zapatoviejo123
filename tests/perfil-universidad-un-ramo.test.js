// Perfil de profe: el aviso al quitar una universidad concuerda en número con sus ramos. Siglas sintéticas.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const ctx={console,URL,currentUser:{id:'p'},supabaseClient:null};
vm.createContext(ctx);vm.runInContext(read('data.js'),ctx);vm.runInContext(read('marketplace.js'),ctx);
const texto=r=>vm.runInContext(`textoQuitarUniversidadPerfil(${JSON.stringify(r)})`,ctx);
const uno=texto(['SYN101']);
assert.equal(uno.mensaje,'Se quitará su ramo SYN101. Cancela para conservarlo.');
assert(!uno.mensaje.includes('1 ramos'));
assert.equal(uno.boton,'Quitar universidad y ramo');
const dos=texto(['SYN101','SYN202']);
assert(dos.mensaje.includes('2 ramos: SYN101, SYN202'));
assert.equal(dos.mensaje,'Se quitarán sus 2 ramos: SYN101, SYN202. Cancela para conservarlos.');
assert.equal(dos.boton,'Quitar universidad y ramos');
console.log('perfil-universidad-un-ramo OK');
