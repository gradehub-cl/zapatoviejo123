// Editar un semestre del historial: la nota mal escrita queda marcada en su
// propio campo (aria-invalid) y el aviso usa hidden, como el resto de los
// editores (#1376, punto 9). Solo cambia el aviso: los textos y lo que se
// guarda siguen igual.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const app=fs.readFileSync(process.env.GRADEHUB_APP||raiz+'app.js','utf8');
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const saca=n=>(app.match(new RegExp('\\nfunction '+n+'\\([\\s\\S]*?\\n\\}'))||[''])[0];

// Elemento falso con lo mínimo que tocan estas funciones.
const el=(value='')=>{const a={};return{value,hidden:true,textContent:'',focus(){this.enfocado=true;},
  setAttribute(k,v){a[k]=String(v);},getAttribute:k=>k in a?a[k]:null,removeAttribute(k){delete a[k];},hasAttribute:k=>k in a};};
const campos={};
const ctx={
  S:{tenant:'uc',historial:[{id:'h',label:'2024-1',ramos:[
    {id:'r1',nombre:'Cálculo',avgOverride:4},{id:'r2',nombre:'Física',avgOverride:5}]}]},
  save:()=>{},track:()=>{},closeModal:()=>{},renderHome:()=>{},renderStats:()=>{},showToast:()=>{},showConfirm:()=>{},
  normName:v=>String(v||'').trim().toLowerCase(),
  rangoNotasTexto:()=>'entre 1,0 y 7,0',
  parseNota:v=>{const n=parseFloat(String(v).replace(',','.'));return n>=1&&n<=7?n:NaN;},
  etiquetaSemestre:()=>'2024-1',recomputeHistGpa:()=>{},insertarEnHistorial:()=>{},
  avisoErrorNativo:()=>{},
  document:{getElementById:id=>campos[id]||null,
    querySelectorAll:()=>Object.keys(campos).filter(k=>/^m-hist-ren-(nota|nueva)-/.test(k)).map(k=>campos[k])}
};
vm.createContext(ctx);
['mostrarErrorCampo','limpiarErrorCampo','limpiarErrorHistRename','confirmRenombrarHist','etiquetaHistRename'].forEach(n=>{
  const src=saca(n);
  if(!src){console.log('  FAIL falta la función '+n);fail++;return;}
  vm.runInContext(src,ctx);
});
const corre=e=>{try{return vm.runInContext(e,ctx);}catch(x){console.log('  (error) '+x.message);return undefined;}};
const nuevo=()=>{
  Object.keys(campos).forEach(k=>delete campos[k]);
  campos['m-hist-ren-err']=el();
  campos['m-hist-ren-nota-0']=el('4,0');campos['m-hist-ren-nota-1']=el('5,0');
  corre("histRename={id:'h',anio:2024,periodo:'1',label:'2024-1',notas:[{id:'r1',txt:'4,0'},{id:'r2',txt:'5,0'}],nuevos:[],quitados:[]}");
};
const antes=()=>JSON.stringify(ctx.S.historial);

console.log('=== Una nota fuera de rango queda marcada en su campo ===');
nuevo();const base=antes();
campos['m-hist-ren-nota-1'].value='9';
corre("confirmRenombrarHist('h')");
const err=campos['m-hist-ren-err'];
chk('no cambia el historial', antes()===base);
chk('el aviso se muestra', err.hidden===false);
chk('con el texto de siempre', err.textContent==='Revisa Física: va entre 1,0 y 7,0.');
chk('el campo malo tiene aria-invalid', campos['m-hist-ren-nota-1'].getAttribute('aria-invalid')==='true');
chk('el campo bueno no', campos['m-hist-ren-nota-0'].getAttribute('aria-invalid')===null);
chk('el foco va al campo malo', campos['m-hist-ren-nota-1'].enfocado===true);
corre('limpiarErrorHistRename()');
chk('limpiar esconde el aviso y lo vacía', err.hidden===true && err.textContent==='');
chk('y quita aria-invalid', campos['m-hist-ren-nota-1'].getAttribute('aria-invalid')===null);

console.log('\n=== Una fila nueva sin nota también ===');
nuevo();
corre("histRename.nuevos=[{id:'n1',nombre:'Química'}]");
campos['m-hist-ren-nueva-n1']=el('');
corre("confirmRenombrarHist('h')");
chk('no cambia el historial', antes()===base);
chk('el aviso pide la nota', campos['m-hist-ren-err'].hidden===false && campos['m-hist-ren-err'].textContent==='Pon la nota final de Química para agregarlo.');
chk('la fila nueva tiene aria-invalid', campos['m-hist-ren-nueva-n1'].getAttribute('aria-invalid')==='true');
corre('limpiarErrorHistRename()');
chk('limpiar la deja sin marca', campos['m-hist-ren-nueva-n1'].getAttribute('aria-invalid')===null && campos['m-hist-ren-err'].hidden===true);

console.log('\n=== Volver a Guardar con la nota corregida limpia el error ===');
nuevo();
campos['m-hist-ren-nota-0'].value='9';
corre("confirmRenombrarHist('h')");
campos['m-hist-ren-nota-0'].value='6,0';
corre("confirmRenombrarHist('h')");
chk('ya no queda aviso ni marca', campos['m-hist-ren-err'].hidden===true && campos['m-hist-ren-nota-0'].getAttribute('aria-invalid')===null);

console.log(`\n${ok} OK, ${fail} fallan`);
if(fail)process.exit(1);
