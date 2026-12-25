// #1376: los avisos de «Archivar semestre» y de «Nota final» se borran al
// corregir y el de la nota final marca su campo (HIG «Entering data»).
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const ids={},store=new Map();
function el(){const oyentes={},attrs={};return {value:'',innerHTML:'',textContent:'',hidden:false,dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},
  addEventListener(t,f){(oyentes[t]=oyentes[t]||[]).push(f);},removeEventListener(){},disparar(t){(oyentes[t]||[]).forEach(f=>f({type:t,preventDefault(){}}));},
  appendChild(){},setAttribute(k,v){attrs[k]=String(v);},removeAttribute(k){delete attrs[k];},getAttribute(k){return k in attrs?attrs[k]:null;},
  querySelectorAll(){return [];},querySelector(){return el();},focus(){this.enfocado=true;},select(){}};}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},querySelector(){return el()},querySelectorAll(){return []},documentElement:el(),body:el()},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),set=(key,v)=>{ctx.fixture=v;run(key+'=fixture')};
run('WRAPPED_ABIERTO=true');
ctx.save=()=>{};ctx.closeModal=()=>{};ctx.openModal=()=>{};ctx.renderHome=()=>{};ctx.renderStats=()=>{};ctx.showToast=()=>{};
const cat=(id,peso,nota)=>({id,nombre:id,peso,directNota:true,notas:[{id:'n'+id,nombre:id,valor:nota,peso:1}]});
const ramo=(id,nombre)=>({id,nombre,creditos:10,categorias:[cat('Prueba',50,5),cat('Examen',50,6)],gates:[]});
function limpiarIds(){for(const k of Object.keys(ids))delete ids[k];}
// La caja del modal entrega a cada selector los campos que el test arma.
function hojaCierre(n,ticks){
  limpiarIds();const caja=el(),notas=[],casillas=[];
  for(let i=0;i<n;i++){notas.push(ids['cierre-oficial-'+i]=Object.assign(el(),{value:'',dataset:{sugerida:''}}));
    if(ticks)casillas.push(ids['cierre-incluir-'+i]=Object.assign(el(),{checked:false}));}
  caja.querySelectorAll=sel=>sel==='.cierre-fila-nota'?notas:sel==='.cierre-fila .sp-semestre input'?casillas:[];
  caja.querySelector=sel=>sel==='form'?(ids['form-cierre-semestre']=ids['form-cierre-semestre']||el()):el();
  ids['modal-content']=caja;return {notas,casillas};
}
set('S',{...run('freshState()'),tenant:'uc',ramos:[ramo('a','Ramo sintético A'),ramo('b','Ramo sintético B')],historial:[]});run("currentUser={id:'u'}");
// 1. Sin ningún tick: aviso; al marcar uno, se va.
{const {casillas}=hojaCierre(2,true);run('prepararArchivoSemestre()');
 run('guardarArchivoRevisado()');assert.equal(ids['cierre-error'].textContent,'Marca al menos un ramo para archivar.');
 assert.equal(run('S.ramos.length'),2,'no archiva nada');
 casillas[0].checked=true;casillas[0].disparar('change');assert.equal(ids['cierre-error'].textContent,'','marcar un ramo borra el aviso');}
// 2. Nota fuera de rango: aviso y campo marcado; al escribir, se limpian ambos.
{const {notas}=hojaCierre(2,false);run('prepararArchivoSemestre()');
 notas[0].value='9';run('guardarArchivoRevisado()');
 assert.match(ids['cierre-error'].textContent,/^Escribe una nota .*, o deja el campo vacío\.$/);
 assert.equal(notas[0].getAttribute('aria-invalid'),'true');assert(notas[0].enfocado);assert.equal(run('S.ramos.length'),2);
 notas[0].value='5';notas[0].disparar('input');
 assert.equal(ids['cierre-error'].textContent,'');assert.equal(notas[0].getAttribute('aria-invalid'),null);}
// 3. Nota final de un ramo archivado.
{limpiarIds();const r=ramo('h1','Ramo sintético H');r.notaOficial=5.5;
 run('S.ramos=[]');set('S.historial',[{id:'hist',label:'2026-1',ramos:[r]}]);
 const caja=el(),guardar=el();caja.querySelector=sel=>sel==='#hist-oficial-guardar'?guardar:el();ids['modal-content']=caja;
 run("abrirNotaOficialHistorial('hist','h1')");
 assert(caja.innerHTML.includes('<p id="hist-oficial-error" role="alert" hidden></p>'),'el aviso parte oculto');
 const campo=ctx.document.getElementById('hist-nota-oficial'),error=ctx.document.getElementById('hist-oficial-error');
 campo.value='9';guardar.disparar('click');
 assert.match(error.textContent,/^Escribe una nota .*\.$/);assert.equal(error.hidden,false);
 assert.equal(campo.getAttribute('aria-invalid'),'true');assert(campo.enfocado);
 assert.equal(run('S.historial[0].ramos[0].notaOficial'),5.5,'no cambia la nota oficial');
 campo.value='6';campo.disparar('input');
 assert.equal(error.textContent,'');assert.equal(error.hidden,true);assert.equal(campo.getAttribute('aria-invalid'),null);}
console.log('cierre-semestre-errores: ok');
