// «Campaña por vencer» en el Resumen del panel de profes cuenta días del
// calendario de Chile, no bloques de 24 h. Anuncios sintéticos, sin red.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
const AHORA=Date.parse('2026-12-22T13:00:00Z'); // 10:00 en Chile
class DateFijo extends Date{constructor(...a){super(...(a.length?a:[AHORA]));}static now(){return AHORA;}}
function nodo(){return {dataset:{},hidden:false,isConnected:true,value:'',textContent:'',innerHTML:'',style:{},
  classList:{add(){},remove(){},toggle(){},contains(){return false}},
  setAttribute(){},removeAttribute(){},getAttribute(){return null},addEventListener(){},
  querySelector(){return null},querySelectorAll(){return []},focus(){},scrollIntoView(){}};}
const ctx=vm.createContext({console,Intl,Date:DateFijo,esc,S:{tenant:'uc'},currentUser:{id:'profesor-sintetico'},enAppNativa:()=>false,
  setTimeout,clearTimeout,
  supabaseClient:{rpc:async()=>({data:[],error:null}),from:()=>({select:async()=>({data:[],error:null})})}});
vm.runInContext(leer('marketplace.js')+'\n'+leer('profesor.js'),ctx);
const run=s=>vm.runInContext(s,ctx);
run('registrarInteraccionMedida=()=>{};registrarMetricaAnuncio=()=>{};registrarAlcanceAnuncio=()=>{};observarImpresionesClases=()=>{};observarRecomendacionClase=()=>{}');

const campana=(id,vence_at)=>({id,estado:'publicado',titulo:'Campaña '+id,ramos_siglas:['SYN101'],
  modalidad:'individual',ubicacion:'online',publicado_at:'2026-12-01T12:00:00Z',vence_at});
async function aviso(vence_at){
  ctx.__raiz=nodo();ctx.__anuncios=[campana('x',vence_at)];
  await run("renderPanelProfesor(__raiz,__anuncios,{cabecera:()=>'',salida:()=>''})");
  const m=/Campaña por vencer · ([^<]*)/.exec(ctx.__raiz.innerHTML);
  return m&&m[1];
}

(async()=>{
  assert.equal(await aviso('2026-12-22T18:00:00Z'),'hasta hoy');     // hoy 15:00
  assert.equal(await aviso('2026-12-23T18:00:00Z'),'hasta mañana');  // mañana 15:00
  assert.equal(await aviso('2026-12-25T18:00:00Z'),'3 días');        // 77 h, tres días de Chile
  assert.equal(await aviso('2026-12-23T02:30:00Z'),'hasta hoy');     // 23:30 de hoy en Chile, ya 23-12 en UTC
  assert.equal(await aviso('2026-12-26T18:00:00Z'),null);            // cuatro días: aún no está por vencer
  console.log('OK: campaña por vencer · hasta hoy, hasta mañana y N días según el día de Chile');
})().catch(e=>{console.error(e);process.exit(1);});
