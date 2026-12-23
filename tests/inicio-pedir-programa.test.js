// Inicio pide el programa de un ramo sin ponderaciones (Lucas, 2026-12-15).
// Ramos y cuentas sintéticos. Se ejecutan los bundles reales.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ids=new Map(),store=new Map(),writes=[],eventos=[],rpcs=[];
function nodo(){const listeners={};return {listeners,innerHTML:'',textContent:'',hidden:true,style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},dataset:{},isConnected:true,addEventListener(k,f){listeners[k]=f},appendChild(){},setAttribute(){},removeAttribute(){},querySelector(){return null},querySelectorAll(){return []},focus(){}};}
const porId=id=>{if(!ids.has(id))ids.set(id,nodo());return ids.get(id)};
const botones={'[data-programa-inicio-subir]':nodo(),'[data-programa-inicio-no]':nodo(),'[data-sugerencia-inicio-ver]':nodo()};
const caja=porId('home-programa');caja.querySelector=s=>botones[s]||null;
let nativa=true,respuesta='disponible';
const ctx={console,Intl,Date,URL,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}}),Capacitor:{isNativePlatform:()=>nativa,Plugins:{}}},document:{getElementById:porId,createElement:()=>nodo(),documentElement:nodo(),body:nodo(),addEventListener(){},querySelector(){return null},querySelectorAll:()=>[]},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>{writes.push(k);store.set(k,String(v))},removeItem:k=>store.delete(k)},sessionStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'https://ejemplo.invalid',pathname:'/',hash:'',search:''},history:{replaceState(){}},setTimeout(){},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
ctx.__rpc=async(nombre,args)=>{rpcs.push({nombre,args});return typeof respuesta==='function'?respuesta(args):{data:respuesta,error:null};};
ctx.__evento=(n,p)=>eventos.push([n,p]);
run(`track=(n,p)=>__evento(n,p);supabaseClient={rpc:__rpc};globalThis.abiertos=[];openRamo=id=>{currentRamoId=id;abiertos.push('ramo:'+id)};abrirProgramaPdf=id=>abiertos.push('pdf:'+id);`);
const ramo=(id,extra={})=>({id,nombre:'Ramo sintético '+id,color:'#888',seccion:1,gates:[],categorias:[],origen:{tenant:'udd',carrera:'carrera-sintetica'},...extra});
function preparar(ramos){ctx.__ramos=ramos;run(`S={...freshState(),tenant:'udd',onboardingDone:true,tipoCuenta:'estudiante',ramos:__ramos};currentUser={id:'cuenta-sintetica'};estadosProgramaInicio.clear();sugerenciasInicio.clear();abiertos=[];leerPautaSugerida=async()=>[];cargarConsenso=async()=>[];asegurarMallasCoordinacion=async()=>{};`);store.clear();writes.length=0;rpcs.length=0;eventos.length=0;respuesta='disponible';nativa=true;caja.hidden=true;caja.innerHTML='';caja.dataset={};porId('home-nota-pendiente').hidden=true;}
(async()=>{
 preparar([ramo('a'),ramo('b',{sigla:'SIN1234'})]);
 const antes=run('JSON.stringify(S)');
 await run('renderProgramaInicio()');
 assert.equal(caja.hidden,false,'sale el aviso');
 assert.match(caja.innerHTML,/¿Tienes el programa de Ramo sintético b\?/,'primero el ramo con sigla: sirve a todo el curso');
 assert.match(caja.innerHTML,/Subir programa/);
 assert.equal(rpcs[0].nombre,'estado_programa_curso');assert.equal(rpcs[0].args.p_sigla,'SIN1234');
 assert.equal(run('JSON.stringify(S)'),antes,'mostrar el aviso no cambia la cuenta');
 assert.equal(JSON.stringify(eventos.at(-1)),'["programa_inicio",{"accion":"ver"}]');
 botones['[data-programa-inicio-subir]'].listeners.click();
 assert.equal(run('abiertos.join()'),'ramo:b,pdf:b','abre la ficha y el mismo formulario de la ficha');
 // Ahora no: se guarda fuera de gradehub_v1 y pasa al siguiente ramo.
 preparar([ramo('a'),ramo('b',{sigla:'SIN1234'})]);
 await run('renderProgramaInicio()');
 botones['[data-programa-inicio-no]'].listeners.click();
 for(let i=0;i<30;i++)await Promise.resolve();
 assert.match(caja.innerHTML,/Ramo sintético a/,'tras Ahora no, el siguiente');
 assert(writes.every(k=>k==='gh_programa_inicio_no'),'solo una clave local propia');
 run("currentUser={id:'otra-cuenta'};estadosProgramaInicio.clear()");
 assert.equal(run('candidatosProgramaInicio().length'),2,'otra cuenta no hereda el descarte');
 // El servidor dice que ya hay programa, lectura o sugerencias: no se pide.
 for(const estado of ['publicado','pendiente','sugerencia','falta_seccion',null]){
  preparar([ramo('a',{sigla:'SIN1234'})]);respuesta=estado;
  await run('renderProgramaInicio()');assert.equal(caja.hidden,true,'no pide con '+estado);
 }
 preparar([ramo('a',{sigla:'SIN1234'})]);respuesta=()=>({data:null,error:{message:'sin red'}});
 await run('renderProgramaInicio()');assert.equal(caja.hidden,true,'sin respuesta clara no pide nada');
 // Ramos que no corresponden.
 preparar([ramo('notas',{categorias:[{id:'c',nombre:'Prueba',peso:100,notas:[]}]}),ramo('manual',{origen:undefined}),ramo('aceptada',{pautaSugerida:{aceptada:true}})]);
 assert.equal(run('candidatosProgramaInicio().length'),0,'con evaluaciones, creado a mano o con sugerencia aceptada no pide');
 // Una pregunta a la vez, solo en la app y nunca a profes.
 preparar([ramo('a')]);porId('home-nota-pendiente').hidden=false;await run('renderProgramaInicio()');assert.equal(caja.hidden,true,'si Inicio pide una nota, espera');assert.equal(rpcs.length,0);
 preparar([ramo('a')]);nativa=false;await run('renderProgramaInicio()');assert.equal(caja.hidden,true,'web sin pedir el PDF');assert.equal(rpcs.length,0,'web sin consultas');
 preparar([ramo('a')]);run("S.tipoCuenta='profesor'");await run('renderProgramaInicio()');assert.equal(caja.hidden,true,'cuenta de profesor sin aviso');
 // Las consultas se guardan: repintar Inicio no vuelve a preguntar al servidor.
 preparar([ramo('a',{sigla:'SIN1234'})]);await run('renderProgramaInicio()');await run('renderProgramaInicio()');assert.equal(rpcs.length,1,'una consulta por ramo');
 // Si otro estudiante ya reportó el ramo, eso va antes que pedir el PDF, y sale
 // también en la web. La lectura es la de la ficha y no cambia la cuenta.
 for(const enApp of [true,false]){
  preparar([ramo('a'),ramo('b')]);nativa=enApp;
  run("globalThis.lecturas=0;leerPautaSugerida=async(ctx,r)=>{lecturas++;return r.id==='b'?[{respaldos:1,estructura:[]}]:[]}");
  const previo=run('JSON.stringify(S)');respuesta='publicado';
  await run('renderProgramaInicio()');await run('renderProgramaInicio()');
  assert.equal(caja.hidden,false);assert.match(caja.innerHTML,/Hay ponderaciones para Ramo sintético b/);assert.match(caja.innerHTML,/Las reportó 1 estudiante\. Compáralas/);
  assert.equal(run('lecturas'),2,'una lectura por ramo aunque Inicio se repinte');
  assert.equal(run('JSON.stringify(S)'),previo,'avisar no carga nada solo');
  botones['[data-sugerencia-inicio-ver]'].listeners.click();assert.equal(run('abiertos.join()'),'ramo:b');
  botones['[data-programa-inicio-no]'].listeners.click();for(let i=0;i<40;i++)await Promise.resolve();
  assert.equal(caja.hidden,true,'Ahora no la guarda');
 }
 assert.equal(run("textoSugerenciaInicio({respaldos:3,fuente:'anterior',periodoReportado:'2026-2'})"),'Las reportaron 3 estudiantes en 2026-2. Compáralas con tu programa y úsalas con un toque.');
 console.log('PASS Inicio pide el programa: el PDF solo en la app, lo reportado también en la web, un ramo a la vez, servidor primero, Ahora no local');
})().catch(e=>{console.error(e);process.exit(1)});
