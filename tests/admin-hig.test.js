const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
// DOM mínimo para ejecutar handlers sobre el HTML generado.
class Nodo{
  constructor(tag='div',attrs={},parent=null){this.tag=tag;this.attrs=attrs;this.parent=parent;this.children=[];this.listeners={};this.value=attrs.value||'';this.checked=false;this.validity={badInput:false};this.hidden='hidden'in attrs;this.isConnected=true;this.dataset={};for(const[k,v]of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;}
  matches(s){if(s[0]==='['){const m=s.match(/^\[([^=\]]+)(?:=(?:"([^"]*)"|([^\]]+)))?\]$/);return !!m&&m[1]in this.attrs&&(m[2]===undefined&&m[3]===undefined||this.attrs[m[1]]===(m[2]??m[3]));}return s[0]==='#'?this.attrs.id===s.slice(1):s[0]==='.'?(this.attrs.class||'').split(' ').includes(s.slice(1)):this.tag===s;}
  querySelectorAll(s){const partes=s.trim().split(/\s+/);if(partes.length>1)return this.querySelectorAll(partes[0]).flatMap(n=>n.querySelectorAll(partes.slice(1).join(' ')));return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  get elements(){const campos={};for(const n of [...this.querySelectorAll('input'),...this.querySelectorAll('select'),...this.querySelectorAll('textarea')])if(n.attrs.name)campos[n.attrs.name]=n;return campos;}
  closest(s){return this.matches(s)?this:this.parent?.closest(s);}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(k,f){this.listeners[k]=f;}
  focus(){this.focused=true;}
  remove(){this.isConnected=false;this.parent.children=this.parent.children.filter(c=>c!==this);}
  set innerHTML(html){
    this.querySelectorAll('article').forEach(n=>n.isConnected=false);this.children=[];this.html=html;let p=this;
    for(const m of html.matchAll(/<\/?([\w-]+)([^>]*)>/g)){
      if(m[0][1]==='/'){if(p!==this)p=p.parent;continue;}
      const attrs={};for(const a of m[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g))attrs[a[1]]=a[2]??'';
      const n=new Nodo(m[1],attrs,p);p.children.push(n);if(n.tag==='option'&&'selected'in attrs)p.value=attrs.value;if(!['input','img','br','hr'].includes(n.tag))p=n;
    }
  }
  get innerHTML(){return this.html;}
}
const root=new Nodo(),calls=[],toasts=[];let modo='ok',confirmacion,pasar=false;
const fecha='2026-09-01T00:00:00Z',historica='2026-08-01T00:00:00Z';
const reportes=[
 {id:'rep-1',tenant:'uc',carrera:'Derecho',ramo:'Curso sintético',evaluacion:'Prueba 1',descripcion:'El programa dice <40 %>',created_at:fecha},
 {id:'rep-2',tenant:'uc',carrera:'Derecho',ramo:'Curso sintético',evaluacion:'Examen',descripcion:'El examen figura en el programa',created_at:historica}
];
const anuncio={id:'a1',titulo:'Clase <sintética>',estado:'publicado',ramos_siglas:['MAT1620'],precio_clp:15000,publicado_at:fecha,vence_at:'2099-01-01T00:00:00Z',campana:{dias:14,tope_clp:15000,dias_cobrados:4,vistas:120,aperturas:12,contactos:2},cobro:{estado:'deuda',monto_clp:4200},cobros:[{publicado_at:fecha,estado:'deuda',monto_clp:4200},{publicado_at:historica,estado:'deuda',monto_clp:6000}]};
const profesores=[{user_id:'p1',nombre:'Docente sintético',estado:'aprobado',anuncios:[anuncio,{...anuncio,id:'a2',estado:'pausado'},{...anuncio,id:'a3',estado:'en_revision',publicado_at:null,campana:null,cobro:null,cobros:[],
  descripcion:'Apoyo <concreto> en el ramo',tenant:'uc',contacto_tipo:'whatsapp',contacto_valor:'+56 9 1234 5678',
  configuracion_campana:{dias:10,inicio:null,tope_clp:12000},criterios:{promedioMenorA:5,avanceMinimo:20}}]}];
profesores.push({user_id:'p2',nombre:'Academia Pendiente',estado:'pendiente',anuncios:[]},
 {user_id:'p3',nombre:'Profesor Pausado',estado:'suspendido',anuncios:[]},
 {user_id:'p4',nombre:'Profesor Rechazado',estado:'rechazado',anuncios:[]});
let panelActual=profesores;
const encuestasAdmin=[
 {id:'cerrada',pregunta:'Encuesta sintética anterior',publico:'uc',inicio:'2000-01-01',termino:'2000-01-05',estado:'activa'},
 {id:'activa',pregunta:'Encuesta sintética activa',publico:'todos',inicio:'2000-02-01',termino:'2099-12-01',estado:'activa'},
 {id:'programada',pregunta:'Encuesta sintética futura',publico:'uc',inicio:'2099-12-02',termino:'2099-12-05',estado:'activa'}
];
const semanasAdmin=[
 {semana:'2026-10-19',nuevas:2,activas:4,vuelven:1,pct_vuelven:50},
 {semana:'2026-10-12',nuevas:3,activas:2,vuelven:1,pct_vuelven:20},
 {semana:'2026-10-05',nuevas:0,activas:5,vuelven:null,pct_vuelven:null}
];
const ctx={console,Intl,S:{get ramos(){throw Error('No leer notas');}},currentUser:{id:'admin-sintetico'},TENANTS:{uc:{label:'UC'}},profesores,root,
 esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])),
 document:{getElementById:()=>root},renderPuertaDosPasos:async(_r,{alPasar})=>{if(pasar)await alPasar();},
 showToast:(text,error)=>toasts.push({text,error}),showConfirm:(_t,_d,fn)=>{confirmacion=fn();},
 supabaseClient:{rpc:async(n,p)=>{calls.push({n,p});if(modo==='throw')throw Error('red caída');if(modo==='denegado')return {error:{code:'42501',message:'sin acceso'}};
  if(modo==='missing-report'&&n==='admin_reportes_programa')return {error:{code:'PGRST202',message:'no existe'}};
  if(n==='admin_encuestas'&&modo==='encuestas-sin-sql')return {error:{code:'PGRST202'}};
  if(n==='comunicado_equipo_actual')return {data:null};
  if(n==='admin_encuestas')return {data:encuestasAdmin};
  const datos={admin_panel_clases:panelActual,admin_reportes_programa:reportes,admin_encuestas:[],crecimiento_semanal_admin:semanasAdmin,campana_anuncio_con_tarifa:[anuncio.campana],alcance_anuncio:3,alcance_anuncio_por_canal:[{canal:'lista',cuentas:3}],
   resumen_metricas_anuncio:[{dia:'2026-09-01',tipo:'impresion',ramo_sigla:'MAT1620',eventos:18}],
   totales_metricas_anuncio:[{vista:'total',clave:'',tipo:'impresion',eventos:18}]};
  return {data:modo==='false'?false:n in datos?datos[n]:true,error:null};}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/app/programas-pdf.js'),'utf8'),ctx);const run=s=>vm.runInContext(s,ctx);run((fs.readFileSync(path.join(__dirname,'../marketplace.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'../profesor.js'),'utf8')));
(async()=>{
 await run('renderAdmin()');assert.equal(calls.length,0,'Sin MFA no pide el panel');assert.equal(root.querySelectorAll('[data-admin-area]').length,0);
 pasar=true;await run('renderAdmin()');assert.match(root.innerHTML,/admin-hig-fila/);assert.match(root.innerHTML,/Clase &lt;sintética&gt;/);
 // Lucas, 19-12-2026: Programas ya no muestra «Reportes del formulario anterior»; los datos quedan en la base.
 assert(!calls.some(c=>c.n==='admin_reportes_programa'),'el panel ya no pide los reportes del formulario anterior');
 assert.equal(root.querySelectorAll('#admin-reportes-programa').length,0);
 assert.doesNotMatch(root.innerHTML,/formulario anterior/i);
 assert.doesNotMatch(root.innerHTML,/Programas reportados/i);
 assert.doesNotMatch(root.innerHTML,/piloto|lo que costaría|data-aprobar|bin\//);
 const areas=root.querySelectorAll('[data-admin-area]');
 // Rediseño (Lucas, 2026-12-14): parte en Hoy; Profesores pasa a Personas, Estadísticas a Crecimiento y Usuarios se reparte.
 assert.deepEqual(areas.map(b=>b.dataset.adminArea),['hoy','personas','anuncios','pautas','crecimiento','comunicar']);
 const tabArea=n=>areas.find(b=>b.dataset.adminArea===n);
 const area=n=>root.querySelector(`[data-admin-panel="${n}"]`);
 assert.equal(area('hoy').hidden,false,'Hoy es la vista inicial');
 assert.equal(area('anuncios').hidden,true);assert.equal(area('personas').hidden,true);
 assert.equal(tabArea('hoy').attrs['aria-selected'],'true');
 assert.equal(root.querySelector('#admin-hig-estado').value,'publicado','Anuncios parte en Publicadas');
 assert.deepEqual(root.querySelectorAll('[data-admin-fila]').filter(n=>!n.hidden).map(n=>n.dataset.adminFila),['a1']);
 // Hoy junta lo que espera una decisión y cada fila lleva a donde se resuelve.
 const hoy=area('hoy');
 const filasHoy=hoy.querySelectorAll('[data-hoy-ir]').map(b=>b.dataset.hoyIr);
 assert.deepEqual(filasHoy,['crecimiento','personas:pendiente','anuncios:revision','anuncios:cobros'],'pulso, postulación, anuncio por revisar y cobro');
 assert.match(root.innerHTML,/<b>Academia Pendiente<\/b><small>Postula a profesor/);assert.match(root.innerHTML,/<b>\$[0-9.]+ por cobrar<\/b>/);
 const rpcsAntesDeNavegar=calls.length;
 tabArea('personas').listeners.click();
 assert.equal(area('personas').hidden,false);
 assert.equal(area('hoy').hidden,true);
 assert(area('personas').querySelector('h3'),'el listado sintético está en la pestaña visible');
 assert(area('personas').querySelector('[data-admin-profesor]'),'las acciones actuales del profesor siguen en su pestaña');
 assert.equal(tabArea('personas').attrs['aria-selected'],'true');
 const visiblesProfesores=()=>root.querySelectorAll('[data-admin-persona]').filter(n=>!n.hidden).map(n=>n.dataset.adminPersona);
 const tabProf=estado=>root.querySelector(`[data-admin-filtro-prof="${estado}"]`);
 const buscarProf=root.querySelector('#admin-buscar-profesor');
 assert.equal(tabProf('pendiente').attrs['aria-selected'],'true');
 assert.deepEqual(visiblesProfesores(),['p2'],'las postulaciones se ven al abrir');
 assert.doesNotMatch(root.innerHTML,/SQL Editor/);
 for(const [estado,id] of [['aprobado','p1'],['pendiente','p2'],['suspendido','p3'],['rechazado','p4']]){
  tabProf(estado).listeners.click();assert.deepEqual(visiblesProfesores(),[id]);
  assert.match(root.innerHTML,new RegExp(`data-admin-filtro-prof="${estado}">[^<]+<span>1</span>`));
 }
 tabProf('rechazado').listeners.keydown({key:'Home',preventDefault(){}});
 assert.equal(tabProf('pendiente').focused,true);
 buscarProf.value='academia';buscarProf.listeners.input();assert.deepEqual(visiblesProfesores(),['p2']);
 buscarProf.value='nadie coincide';buscarProf.listeners.input();assert.equal(root.querySelector('#admin-profesores-vacio').hidden,false);
 buscarProf.value='';tabProf('aprobado').listeners.click();
 let prevenido=false;
 tabArea('personas').listeners.keydown({key:'ArrowRight',preventDefault(){prevenido=true;}});
 assert.equal(prevenido,true);assert.equal(tabArea('anuncios').focused,true);
 assert.equal(area('anuncios').hidden,false);
 area('hoy').listeners.click({target:area('hoy').querySelector('[data-hoy-ir="personas:pendiente"]')});
 assert.equal(area('personas').hidden,false,'la fila de postulación abre Personas');assert.equal(tabProf('pendiente').attrs['aria-selected'],'true','en Por revisar');
 tabProf('aprobado').listeners.click();
 const rpcsCrecimiento=calls.length;
 tabArea('crecimiento').listeners.click();
 assert.equal(area('crecimiento').hidden,false);
 assert(area('crecimiento').querySelector('#admin-crecimiento-titulo'),'muestra el crecimiento real de la página');
 assert.deepEqual(calls.slice(rpcsCrecimiento).map(c=>c.n),['admin_crecimiento_universidades','admin_embudo_cuentas'],'por universidad y embudo se piden al abrir Crecimiento');
 const crecimiento=area('crecimiento').querySelector('.admin-crecimiento');
 const semana=crecimiento.querySelector('[data-adm-semana]');
 const tarjetas=crecimiento.querySelectorAll('[data-adm-metrica]');
 const graficos=crecimiento.querySelectorAll('[data-adm-vista]');
 const cifrasSemana=()=>tarjetas.map(b=>b.innerHTML.match(/<strong>(.*?)<\/strong>/)[1]);
 const seleccionadas=()=>graficos.map(g=>g.querySelectorAll('[data-admin-col]').findIndex(c=>'elegida' in c.dataset));
 tarjetas[1].listeners.click();
 const barra=graficos[1].querySelectorAll('[data-admin-col]')[1];
 graficos[1].querySelector('.admin-grafico-area').listeners.click({target:barra});
 assert.equal(semana.selectedIndex,1);
 assert.deepEqual(cifrasSemana(),['2','3','20%'],'las tres cifras corresponden a la semana tocada');
 assert.match(tarjetas[0].innerHTML,/vs\. 5 oct/,'la comparación usa la semana anterior a la elegida');
 assert.deepEqual(tarjetas.map(b=>b.attrs['aria-pressed']),['false','true','false']);
 assert.deepEqual(graficos.map(g=>g.hidden),[true,false,true]);
 tarjetas[2].listeners.click();
 assert.deepEqual(seleccionadas(),[1,1,1],'la misma semana queda marcada en las tres vistas');
 assert.deepEqual(cifrasSemana(),['2','3','20%']);
 semana.selectedIndex=2;semana.listeners.change();
 assert.deepEqual(cifrasSemana(),['5','0','—'],'el selector admite cero real y retención sin dato');
 assert.deepEqual(seleccionadas(),[0,0,0]);
 assert.equal(tarjetas[2].attrs['aria-pressed'],'true');
 const rpcsComunicar=calls.length;
 tabArea('comunicar').listeners.click();
 assert.equal(area('comunicar').hidden,false);
 assert(area('pautas').querySelector('#admin-pautas-contenido'),'Programas conserva su contenido');
 await new Promise(setImmediate);
 assert(area('comunicar').querySelector('.encuesta-crear'),'Comunicar permite crear encuestas');
 const encuestas=area('comunicar').querySelectorAll('[data-encuesta-admin]');
 assert.deepEqual(encuestas.map(n=>n.dataset.encuestaAdmin),['activa','programada','cerrada']);
 assert.match(area('comunicar').querySelector('#admin-encuestas-contenido').innerHTML,/Programada/);
 assert.equal(encuestas.at(-1).querySelectorAll('[data-encuesta-cambiar]').length,0,'la terminada solo permite ver resultados');
 assert.deepEqual(calls.slice(rpcsComunicar).map(c=>c.n),['admin_encuestas','comunicado_equipo_actual'],'solo Comunicar consulta sus datos al abrir');
 modo='encuestas-sin-sql';area('comunicar').querySelector('[data-encuestas-actualizar]').listeners.click();
 await new Promise(setImmediate);
 assert.match(root.querySelector('#admin-encuestas-contenido').html,/Encuestas todavía no disponibles/,'sin SQL la sección explica el estado');
 modo='ok';
 tabArea('anuncios').listeners.click();
 assert.equal(root.querySelectorAll('[data-admin-estadisticas]').length,3);
 const ver=root.querySelectorAll('[data-admin-estadisticas]').find(b=>b.dataset.adminEstadisticas==='a1');
 const panel=root.querySelector('#admin-estadisticas-a1');
 const antes=calls.length;await ver.listeners.click();
 assert.equal(panel.hidden,false);assert.equal(ver.attrs['aria-expanded'],'true');
 for(const texto of ['Estadísticas del aviso','Presupuesto utilizado','Se mostró','La abrieron','Te contactaron','Más estadísticas','Cómo llegaron'])
  assert(panel.innerHTML.includes(texto),`Falta ${texto} en las estadísticas del admin`);
 assert.match(panel.innerHTML,/Solo totales por anuncio/);
 assert.deepEqual(calls.slice(antes).map(c=>c.n),['admin_panel_clases','campana_anuncio_con_tarifa','admin_anuncio_publico','alcance_anuncio_por_canal','resumen_metricas_anuncio','totales_metricas_anuncio','historial_anuncio','resumen_eventos_anuncio']);
 assert(calls.slice(antes).filter(c=>c.p).every(c=>c.p.p_anuncio_id==='a1'));
 await ver.listeners.click();assert.equal(panel.hidden,true);
 modo='throw';await ver.listeners.click();assert.match(panel.innerHTML,/No pudimos cargar las estadísticas/);assert.equal(ver.textContent,'Reintentar estadísticas');
 modo='ok';await ver.listeners.click();assert.match(panel.innerHTML,/Presupuesto utilizado/);
 const pausado=root.querySelectorAll('[data-admin-estadisticas]').find(b=>b.dataset.adminEstadisticas==='a2');
 await pausado.listeners.click();assert.match(root.querySelector('#admin-estadisticas-a2').innerHTML,/Se mostró/);
 const borrador=root.querySelectorAll('[data-admin-estadisticas]').find(b=>b.dataset.adminEstadisticas==='a3');
 const sinNumeros=calls.length;await borrador.listeners.click();assert.equal(calls.length,sinNumeros+1);assert.match(root.querySelector('#admin-estadisticas-a3').innerHTML,/sus estadísticas aparecerán acá/);
 assert.match(root.innerHTML,/Apoyo &lt;concreto&gt;/);assert.match(root.innerHTML,/\+56 9 1234 5678/);
 assert.match(root.innerHTML,/10 días · parte Al aprobar · tope \$12\.000/);
 assert(root.querySelector('[data-admin-publicar]'));
 assert.equal(run("filtrarAdminHig(filasAdminHig(profesores),{seccion:'revision'}).length"),1);
 assert.equal(run("filtrarAdminHig(filasAdminHig(profesores),{estado:'pausado',busqueda:'sintetico'}).length"),1);
 assert.equal(run("filtrarAdminHig(filasAdminHig([{...profesores[0],estado:'suspendido'}]),{estado:'publicado'}).length"),0);
 assert.match(run("filaAdminAnuncio({...profesores[0].anuncios[0],estado:'pausado',publicado_at:'2099-01-01T00:00:00Z'},Date.now())"),/data-admin-terminar/,'una campaña pausada antes de iniciar también se puede cerrar con costo cero');
 root.querySelectorAll('[data-admin-seccion]').find(b=>b.dataset.adminSeccion==='revision').listeners.click();
 assert.equal(root.querySelectorAll('[data-admin-fila]').filter(n=>!n.hidden).length,1);
 root.querySelector('[data-admin-area="personas"]').listeners.click();
 tabProf('pendiente').listeners.click();
 root.querySelector('#admin-buscar-profesor').value='academia';
 root.querySelector('#admin-buscar-profesor').listeners.input();
 await run('pintarPanelAdmin(root)');
 assert.equal(area('personas').hidden,false,'una acción que repinta conserva la subpestaña');
 assert.equal(tabProf('pendiente').attrs['aria-selected'],'true');
 assert.equal(root.querySelector('#admin-buscar-profesor').value,'academia','también conserva la búsqueda de profesores');
 assert.deepEqual(visiblesProfesores(),['p2']);
 root.querySelector('#admin-buscar-profesor').value='';tabProf('aprobado').listeners.click();
 root.querySelector('[data-admin-area="anuncios"]').listeners.click();
 assert.equal(root.querySelectorAll('[data-admin-fila]').filter(n=>!n.hidden).length,1,'conserva el filtro de anuncios');
 root.querySelector('[data-admin-publicar]').listeners.click();await confirmacion;
 assert(calls.some(c=>c.n==='admin_publicar_anuncio'&&c.p.p_anuncio_id==='a3'));
 let comentario=root.querySelector('[data-admin-comentario]');
 root.querySelector('[data-admin-devolver]').listeners.click();
 assert.equal(toasts.at(-1).error,true,'devolver exige comentario');
 comentario.value='Corrige el contacto antes de publicar.';
  await root.querySelector('[data-admin-devolver]').listeners.click();
  assert(calls.some(c=>c.n==='admin_devolver_anuncio'&&c.p.p_comentario==='Corrige el contacto antes de publicar.'));
 root.querySelector('[data-admin-borrar]').listeners.click();await confirmacion;
 assert(calls.some(c=>c.n==='admin_borrar_anuncio_revision'&&c.p.p_anuncio_id==='a3'));
  root.querySelector('[data-admin-terminar]').listeners.click();await confirmacion;
  assert(calls.some(c=>c.n==='admin_terminar_anuncio_pausado'&&c.p.p_publicado_at===fecha));
 assert.equal(run("filtrarAdminHig(filasAdminHig([{...profesores[0],anuncios:[{...profesores[0].anuncios[0],estado:'eliminado'}]}]),{seccion:'campanas'}).length"),0);
 assert.equal(run("filtrarAdminHig(filasAdminHig([{...profesores[0],anuncios:[{...profesores[0].anuncios[0],estado:'eliminado'}]}]),{seccion:'cobros'}).length"),1);
 modo='throw';root.querySelector('[data-admin-publicar]').listeners.click();await confirmacion;
 assert.equal(toasts.at(-1).error,true,'un error de red al publicar no muestra éxito');
 modo='ok';
 const filas=()=>root.querySelectorAll('[data-admin-cobro]');
 let fila=filas().find(f=>f.dataset.adminCobro==='a1'&&f.dataset.publicadoAt===historica);
 fila.querySelector('[data-cobro-estado]').value='cobrado';fila.querySelector('[data-cobro-monto]').value='$6.000';
 await fila.querySelector('[data-cobro-guardar]').listeners.click();
 const cobro=calls.find(c=>c.n==='admin_marcar_cobro_publicacion');assert.deepEqual(JSON.parse(JSON.stringify(cobro.p)),{p_anuncio_id:'a1',p_publicado_at:historica,p_estado:'cobrado',p_monto_clp:6000});
 assert.match(toasts.at(-1).text,/Cobro guardado/);
 for(const fallo of ['false','throw']){
  modo=fallo;fila=filas()[0];await fila.querySelector('[data-cobro-guardar]').listeners.click();assert.equal(toasts.at(-1).error,true);assert.equal(fila.querySelector('[data-cobro-guardar]').disabled,false);
  root.querySelector('[data-admin-pausar]').listeners.click();await confirmacion;assert.equal(toasts.at(-1).error,true);
 }
 modo='ok';const antesPausar=calls.length;root.querySelector('[data-admin-pausar]').listeners.click();await confirmacion;
 assert(calls.slice(antesPausar).some(c=>c.n==='admin_pausar_anuncio'));
 root.querySelector('[data-admin-profesor]').listeners.click();await confirmacion;assert(calls.some(c=>c.n==='admin_estado_profesor'&&c.p.p_estado==='suspendido'));
 assert(calls.every(c=>!/^registrar_/.test(c.n)));
 panelActual=[{...profesores[0],anuncios:[{...anuncio,estado:'pausado',publicado_at:'2026-09-30T00:00:00Z'},...profesores[0].anuncios.slice(1)]}];
 const previas=calls.length;
 await root.querySelectorAll('[data-admin-estadisticas]').find(b=>b.dataset.adminEstadisticas==='a1').listeners.click();
 assert.deepEqual(calls.slice(previas).map(c=>c.n).filter(n=>n!=='admin_comentarios'&&n!=='admin_cartas'&&n!=='admin_anuncio_publico'&&n!=='crecimiento_semanal_admin'&&n!=='admin_alcance_diario'&&n!=='admin_historial_anuncios'&&n!=='admin_alumnos_ejemplo'&&n!=='admin_descuento_anuncio'&&n!=='admin_descuento_codigo_anuncio'&&n!=='admin_editar_anuncio'&&n!=='admin_directorio_perfiles'&&n!=='admin_ediciones_anuncio_pendientes'),['admin_panel_clases','admin_inicio_campanas','admin_panel_clases','admin_denuncias','admin_denuncias_usuarios','admin_centros','admin_programas_con_error','admin_centros_resumen'],'si el aviso cambió se repinta sin mezclar gráficos de publicaciones');
 assert(calls.slice(previas).filter(c=>c.n==='admin_descuento_anuncio').every(c=>c.p.p_anuncio_id===null&&c.p.p_pct===null),'la comprobación de descuento no edita anuncios');
 assert(calls.slice(previas).filter(c=>c.n==='admin_editar_anuncio').every(c=>c.p.p_anuncio_id===null&&JSON.stringify(c.p.p_datos)==='{}'),'la comprobación de edición no escribe anuncios');
 assert.match(toasts.at(-1).text,/Actualicé el panel/);
 run('vistaAdmin.profesores=null;vistaAdmin.busquedaProfesores=""');
 await run('pintarPanelAdmin(root)');
 assert.equal(tabProf('aprobado').attrs['aria-selected'],'true','sin postulaciones abre en Activos');
 assert.deepEqual(visiblesProfesores(),['p1']);
 assert.match(root.innerHTML,/data-admin-filtro-prof="pendiente">Por revisar <span>0/);

 modo='missing-report';await run('pintarPanelAdmin(root)');await new Promise(setImmediate);
 assert.match(root.innerHTML,/admin-hig-fila/,'sin el SQL nuevo sigue disponible el panel de clases');
 modo='denegado';await run('pintarPanelAdmin(root)');assert.match(root.innerHTML,/no tiene acceso/);assert.doesNotMatch(root.innerHTML,/admin-hig-fila/);
 console.log('OK admin HIG: MFA, acceso denegado, filtros, cobro por fecha histórica, RPC reales y errores sin falso éxito');
 // El contador de la lista concuerda en número desde el primer render, no solo al filtrar.
 ctx.uno=[{user_id:'p-uno',nombre:'Docente sintético',estado:'aprobado',anuncios:[{...anuncio,id:'solo'}]}];
 ctx.dos=[{user_id:'p-dos',nombre:'Docente sintético',estado:'aprobado',anuncios:[{...anuncio,id:'d1'},{...anuncio,id:'d2'}]}];
 assert.match(run('panelAdminHigHTML(uno,new Date("2026-09-02T00:00:00Z"),[],"anuncios")'),/id="admin-hig-cantidad"[^>]*>1 anuncio</);
 assert.match(run('panelAdminHigHTML(dos,new Date("2026-09-02T00:00:00Z"),[],"anuncios")'),/id="admin-hig-cantidad"[^>]*>2 anuncios</);
 // Alcance: singular con una sola cuenta (datos sintéticos).
 ctx.alcUno=[{dia:'2026-09-01',vieron:1,abrieron:0,contactaron:0}];
 ctx.alcTres=[{dia:'2026-09-01',vieron:3,abrieron:0,contactaron:0}];
 const alcUno=run('clasesEstadisticasAdminHTML([],alcUno,new Date("2026-09-02T00:00:00Z").getTime())'),alcTres=run('clasesEstadisticasAdminHTML([],alcTres,new Date("2026-09-02T00:00:00Z").getTime())');
 assert.match(alcUno,/1 cuenta por campaña/);assert.doesNotMatch(alcUno,/1 cuentas/);
 assert.match(alcTres,/3 cuentas por campaña/);
 // Segmentados de Admin a 44 pt de alto (HIG Buttons y Accessibility): ninguna regla los deja más bajos.
 const css=fs.readFileSync(path.join(__dirname,'../styles.css'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
 for(const sel of ['.adm .pe-periodos button','.adm-lista .adm-seg button']){
  const altos=[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m=>m[1].split(',').some(s=>s.trim()===sel)).flatMap(m=>[...m[2].matchAll(/(?:^|;)\s*(?:min-)?height:\s*([^;]+)/g)].map(a=>a[1].trim()));
  assert.ok(altos.length,`${sel} declara su alto mínimo`);
  for(const alto of altos){const px=/^(\d+(?:\.\d+)?)px$/.exec(alto);assert.ok(px&&Number(px[1])>=44,`${sel} no baja de 44px (dice ${alto})`);}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
