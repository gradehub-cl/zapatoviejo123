// Ponerle fecha a un pendiente desde la Agenda no saca de la Agenda ni toca
// nombre, peso o notas. Antes llevaba a la ficha y abría el editor completo.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../src/render-agenda/estado-y-orden.js'),'utf8');
const desde=src.indexOf('function abrirFechaAgenda'),hasta=src.indexOf('function resolverRecorreccionAgenda');
const campos={},llamadas=[],oyentes={};
const caja={innerHTML:'',querySelector:q=>({addEventListener:(t,f)=>{oyentes[q+t]=f;}})};
const ctx={S:{ramos:[{id:'r',nombre:'Ramo <de> prueba',categorias:[
    {id:'c',nombre:'Control',peso:30,notas:[]},{id:'g',nombre:'Tareas',peso:70,slots:2,notas:[{id:'n',slot:0,valor:5}]}]}]},
  document:{getElementById:id=>id==='modal-content'?caja:campos[id]},esc:s=>String(s).replace(/</g,'&lt;'),
  campoFechaHoraHTML:()=>'[fecha]',sugerenciaFechaHTML:()=>'',fechaCompartida:()=>null,fechasCasillasHTML:(r,c,n)=>`[${n} casillas]`,
  leerHora:()=>campos.hora||null,leerSala:()=>'B12',
  marcarFechaUsuarioSiCambio:(c,f,h)=>{if((c.fecha||null)===f)return;c.fecha=f;c.hora=h;},marcarOrigenCompartido(){},
  asignarSalaEvaluacion:(c,s)=>{if(c.fecha)c.sala=s;},
  guardarFechasCasillas:(r,c)=>{llamadas.push('casillas');c.notas[0].fecha='2026-11-20';}};
for(const f of ['openRamo','openModal','closeModal','save','track','renderAgenda','renderHome','showToast'])ctx[f]=()=>llamadas.push(f);
ctx.window={};ctx.repintarAgenda=()=>ctx.renderAgenda(); // repintar desliza las filas y pinta lo mismo
vm.createContext(ctx);vm.runInContext(src.slice(desde,hasta),ctx);
const [control,tareas]=ctx.S.ramos[0].categorias,abrir=cat=>{llamadas.length=0;ctx.abrirFechaAgenda({ramo:ctx.S.ramos[0],cat});};
const enviar=()=>{llamadas.length=0;oyentes['formsubmit']({preventDefault(){}});};
abrir(control);
assert.deepEqual(llamadas,['openModal'],'abre una hoja sin ir a la ficha');
assert(caja.innerHTML.includes('Ramo &lt;de> prueba')&&caja.innerHTML.includes('[fecha]'),'dice de qué ramo es');
campos['m-cat-fecha']={value:''};enviar();
assert.deepEqual(llamadas,['closeModal'],'sin fecha no guarda ni avisa');
abrir(control);campos['m-cat-fecha']={value:'2026-11-20'};campos.hora='08:30';enviar();
assert.deepEqual([control.fecha,control.hora,control.sala,control.nombre,control.peso],['2026-11-20','08:30','B12','Control',30]);
assert(llamadas.includes('save')&&llamadas.includes('renderAgenda')&&!llamadas.includes('openRamo'),'guarda y sigue en la Agenda');
abrir(tareas);assert(caja.innerHTML.includes('[2 casillas]'),'un grupo muestra una fecha por casilla');
enviar();assert(llamadas.includes('casillas')&&tareas.notas[0].valor===5,'la nota puesta no cambia');
// Si al sincronizar la evaluación ya no está, se cierra sin romper nada.
abrir(control);ctx.S.ramos[0].categorias=[tareas];enviar();
assert.deepEqual(llamadas,['closeModal']);
console.log('OK: la fecha se pone desde la Agenda, sin salir de ella');
