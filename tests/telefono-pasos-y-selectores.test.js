// Lo que solo se nota con el dedo: un selector repintado no vuelve a abrir su
// menú, Enter en el onboarding avanza o baja el teclado, y los textos del
// armador y de la nota final calzan con lo que hay.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const raiz=process.env.GRADEHUB_ROOT||path.join(__dirname,'..');
const app=fs.readFileSync(path.join(raiz,'app.js'),'utf8'),html=fs.readFileSync(path.join(raiz,'index.html'),'utf8');
const fuente=(n,src=app)=>{const i=src.indexOf('\nfunction '+n+'(');assert.ok(i>0,'existe '+n);const fin=src.indexOf('\n',i+1),una=src.slice(i,fin);return /}\s*$/.test(una)?una:src.slice(i,src.indexOf('\n}',i)+2);};

console.log('=== Selector recién usado ===');
const ctx={document:{activeElement:null}};vm.createContext(ctx);
vm.runInContext(fuente('enfocarSelectorSinAbrir'),ctx);
const etiqueta={attrs:{},style:{},focos:[],hasAttribute(k){return k in this.attrs;},focus(o){this.focos.push(o);}};
const selector={closest:s=>s==='label'?etiqueta:null,parentElement:null};
ctx.__s=selector;vm.runInContext('enfocarSelectorSinAbrir.call(__s,{preventScroll:true})',ctx);
assert.equal(etiqueta.focos.length,1,'el foco va a la etiqueta, no al selector');
assert.equal(etiqueta.focos[0].preventScroll,true,'sin mover la vista');
assert.equal(etiqueta.tabIndex,-1,'la etiqueta no entra al orden del Tab');
assert.match(app,/matchMedia\('\(pointer:coarse\)'\)\.matches\)HTMLSelectElement\.prototype\.focus=enfocarSelectorSinAbrir/,'solo en pantallas táctiles');

console.log('=== Enter en el onboarding ===');
const campo=(id,tagName='INPUT')=>({id,tagName,bajo:0,blur(){this.bajo++;},focus(){ob.document.activeElement=this;}});
const nombre=campo('ob-name'),apellido=campo('ob-apellido');let listo=false,avanzo=0;
const ob={document:{activeElement:nombre,getElementById:id=>id==='ob-apellido'?apellido:null},obStep:1,obStepValid:()=>listo,obEsperaMalla:()=>false,obPasos:()=>[1,2],obRender:()=>{avanzo++;},completeOnboarding(){}};
vm.createContext(ob);vm.runInContext(fuente('obEnterIncompleto')+fuente('obNext'),ob);
vm.runInContext('obNext()',ob);
assert.equal(ob.document.activeElement,apellido,'del nombre pasa al apellido');assert.equal(nombre.bajo,0,'sin bajar el teclado');
vm.runInContext('obNext()',ob);
assert.equal(apellido.bajo,1,'en el apellido, si falta el año, baja el teclado');assert.equal(avanzo,0);
listo=true;vm.runInContext('obNext()',ob);assert.equal(avanzo,1,'con todo listo, avanza');
for(const [id,tecla] of [['ob-name','next'],['ob-apellido','done']]){
  const tag=html.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`))[0];
  assert.match(tag,new RegExp(`enterkeyhint="${tecla}"`));assert.match(tag,/spellcheck="false"/,'un apellido no se subraya en rojo');
}

console.log('=== Fecha y hora dentro de su casilla ===');
assert.match(fs.readFileSync(path.join(raiz,'styles.css'),'utf8'),/@supports\(-webkit-touch-callout:none\)\{input\[type=date\],input\[type=time\]\{-webkit-appearance:none;appearance:none;\}\}/,'iOS suma el relleno al ancho si queda la apariencia nativa');

console.log('=== Nota final sin nota ===');
const hoja=fuente('abrirNotaOficialHistorial');
assert.match(hoja,/notaPortalValida\(r\.notaOficial\)\|\|sugerida\?'Si tu portal dice otra nota, cámbiala\.':'Cuando salga en tu portal, anótala acá\.'/);
console.log('OK');
