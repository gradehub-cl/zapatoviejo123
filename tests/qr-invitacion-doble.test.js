// «Mostrar QR» con dos toques seguidos: la primera vez se baja el generador y
// ambos toques esperan la misma promesa. Queda un solo diálogo. Datos sintéticos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},querySelector(){return nodo()},querySelectorAll(){return []},dataset:{}});
const dialogos=[];let agregados=0,descargas=0;
const crear=tag=>{
  const el=nodo();if(tag!=='dialog')return el;
  const cerrar=nodo();cerrar.addEventListener=(ev,f)=>{if(ev==='click')el.tocarListo=f;};
  return Object.assign(el,{open:false,showModal(){this.open=true;},close(){this.open=false;},
    remove(){const i=dialogos.indexOf(this);if(i>=0)dialogos.splice(i,1);},querySelector:()=>cerrar});
};
const body=nodo();body.appendChild=el=>{agregados++;dialogos.push(el);};
const head=nodo();
const ctx={console,setTimeout,clearTimeout,Intl,URL,encodeURIComponent,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
 document:{getElementById:nodo,createElement:crear,addEventListener(){},documentElement:nodo(),head,body,querySelectorAll:()=>[],
  querySelector:s=>s.startsWith('.inv-qr-dialogo')?dialogos.find(d=>d.className==='inv-qr-dialogo'&&(!s.includes('[open]')||d.open))||null:null},
 navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','marketplace.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
// El script del generador termina de bajar un tick después.
head.appendChild=s=>{descargas++;setTimeout(()=>{ctx.window.qrcode=()=>({addData(){},make(){},getModuleCount:()=>21,isDark:()=>false});s.onload();},0);};
const eventos=[];ctx.__eventos=eventos;
vm.runInContext('track=e=>{__eventos.push(e);}',ctx);
const mostrar=()=>vm.runInContext("mostrarQRInvitacion({link:'https://gradehub.cl/x'})",ctx);
(async()=>{
  assert.deepEqual(await Promise.all([mostrar(),mostrar()]),[true,true]);
  assert.equal(descargas,1,'el generador se baja una vez');
  assert.equal(agregados,1,'dos toques dejan un solo diálogo');
  assert.deepEqual(eventos,['panel_alumnos_qr_mostrado'],'y una sola medición');
  assert.equal(dialogos[0].open,true);
  dialogos[0].tocarListo();
  assert.equal(dialogos.length,0,'«Listo» no deja otro debajo');
  assert.equal(await mostrar(),true);
  assert.equal(agregados,2,'después de cerrarlo se puede volver a abrir');
  assert.equal(dialogos[0].open,true);
  assert.equal(eventos.length,2);
  console.log('PASS QR de invitación: dos toques, un diálogo y una medición');
})().catch(e=>{console.error(e);process.exit(1);});
