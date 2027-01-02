// El armador en computador: una sola barra y una sola tarjeta por ramo, con
// secciones o a mano. Ramos y secciones INVENTADOS.
require('./fijar-fecha')('2026-12-28');
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const stub=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},dataset:{},addEventListener(){},appendChild(){},closest(){return null;},contains(){return false;},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',setAttribute(){},getAttribute(){return null;},removeAttribute(){},querySelector(){return null;},querySelectorAll(){return [];},focus(){},remove(){}});
const ids={},el=id=>ids[id]||(ids[id]=stub());
const zona=stub(),col={...stub(),querySelector:s=>s==='.ar-v-inscripcion'?zona:null};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:stub,addEventListener(){},documentElement:stub(),body:stub(),head:stub(),
  querySelector:s=>s==='.px-col-ramos'?col:null,querySelectorAll:()=>[]},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:'',search:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const run=c=>vm.runInContext(c,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const plan={id:'p1',nombre:'Mi <plan>',periodo:'2027-1',manual:true,ramos:[{sigla:'TST1001',nombre:'Ramo Uno',seccion:2,nrc:12345,profesores:[],otras:[]},{sigla:'TST1002',nombre:'Ramo Dos',seccion:null,nrc:null,profesores:[],otras:[]}],bloques:[{sigla:'TST1001',dia:'L',modulo:1,tipo:'CLAS',fijo:true}],inscritos:[],diasFijos:1,ventanas:0};
ctx.__plan=plan;let avisos=[],menu=null;
Object.assign(ctx,{showToast:t=>avisos.push(t),save(){},track(){},abrirMenu:(b,i)=>{menu=i;}});
run("S={...S,tenant:'uc',ramos:[],historial:[],horariosGuardados:[__plan]};esCuentaProfesor=()=>false;tomaEsHoy=()=>false;");
const barra=b=>{ctx.__b=b;run('armadorPintarBarra(__b)');return el('px-acciones').innerHTML;};
const tocar=(bar,extra={})=>{ctx.__t={isConnected:true,dataset:{bar,...extra}};run('armadorBarraTocar(__t)');};
const uno=(h,re)=>(h.match(re)||[]).length===1;
const p=run('S.horariosGuardados[0]');

console.log('\nBarra: siempre los mismos botones');
let h=barra({plan:null,hay:false,nrc:[]});
chk('sin horario: Compartir y Guardar en su lugar, apagados, y sin «···»',uno(h,/data-bar="compartir" aria-disabled="true"/g)&&/data-bar="guardar" aria-disabled="true">Guardar</.test(h)&&!/data-bar="mas"/.test(h));
tocar('guardar');tocar('compartir');
chk('tocarlos apagados dice qué falta',avisos.length===2&&/agrega ramos|Ubica al menos/.test(avisos[0]));
chk('la pestaña dice que no está guardado',/Plan B <span class="ah-borrador">sin guardar/.test(el('px-planes').innerHTML));
h=barra({plan:p,hay:true,nrc:p.ramos.filter(r=>r.nrc)});
chk('guardado: el mismo botón lo dice y no vuelve a guardar',/aria-disabled="true"><svg.*Guardado</.test(h)&&uno(h,/data-bar="guardar"/g));
chk('el nombre del plan va escapado',/Mi &lt;plan&gt;/.test(el('px-planes').innerHTML)&&!/<plan>/.test(el('px-planes').innerHTML));
chk('con cambios, «Guardar» se prende de nuevo',/data-bar="guardar">Guardar</.test(barra({plan:p,cambios:true,hay:true,nrc:[]})));
chk('cambiando un plan, lo que se guarda es ese plan: sigue elegido y no aparece otro',/data-bar="guardar">Guardar</.test(barra({plan:null,hay:true,rearma:p,nrc:[]}))&&/data-id="p1" aria-pressed="true">Mi &lt;plan&gt;.*sin guardar/.test(el('px-planes').innerHTML)&&!/Plan B/.test(el('px-planes').innerHTML));
// El menú «···» vive en hojas.js.
vm.runInContext(fs.readFileSync(path.join(raiz,'src/hojas/ordenar-planes.js'),'utf8'),ctx);
barra({plan:p,hay:true,nrc:[p.ramos[0],p.ramos[0]]});tocar('mas');
chk('«···» lleva renombrar, duplicar, copiar los NRC y borrar, con borrar al final y en rojo',menu.map(x=>x.texto||x).join()==='Renombrar,Duplicar,Copiar todos los NRC,sep,Borrar plan'&&menu[4].peligro);

console.log('\nDerecha: ramos o inscripción');
ctx.__g=p;run('armadorPintarLado(__g)');
chk('con el plan guardado parte por los ramos',col.dataset.lado==='ramos'&&/data-lado="inscripcion" aria-pressed="false">Inscripción <span[^>]*>0 de 2</.test(el('px-lado').innerHTML)&&zona.innerHTML==='');
run("armadorPintarLado(__g,'inscripcion')");
chk('al elegir Inscripción salen las casillas, una por ramo',col.dataset.lado==='inscripcion'&&(zona.innerHTML.match(/data-ah-ins=/g)||[]).length===2);
run('armadorPintarLado(null)');
chk('sin plan guardado no hay nada que inscribir',col.dataset.lado==='ramos'&&el('px-lado').innerHTML===''&&zona.innerHTML==='');
run("_armadorLado={plan:null,ver:null};tomaEsHoy=()=>true;armadorPintarLado(__g)");
chk('el día de la toma parte por la inscripción',col.dataset.lado==='inscripcion');

console.log('\nTarjeta de un ramo');
const tarjeta=abierta=>{ctx.__a=abierta;return run("armadorTarjetaHTML({r:{sigla:'TST1001',nombre:'Ramo Uno'},color:'px-c0',meta:['TST1001 · Secc. 2','Ana <Paz>'],abierta:__a,elegir:'',quitar:'',opiniones:'data-op',nrc:proximoNrcBoton(12345,'TST1001',2),cuerpo:'<i>detalle</i>'})");};
for(const a of [false,true]){const t=tarjeta(a);
  chk(`${a?'abierta':'cerrada'}: notas y opiniones, NRC y quitar a un toque`,uno(t,/data-op>Notas y opiniones/g)&&uno(t,/proximoCopiarUno/g)&&uno(t,/aria-label="Quitar Ramo Uno"/g)&&/Ana &lt;Paz&gt;/.test(t)&&/detalle/.test(t)===a&&t.includes(`aria-expanded="${a}"`));}

console.log(`\n${ok} ok, ${fail} fail`);setImmediate(()=>process.exit(fail?1:0));
