// Grupos: «Ahora en la u», «Libres juntos» y «Estudiar juntos» (Lucas, 2026-11-22).
// Horarios y personas sintéticos; funciones reales de los bundles.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
const nuevo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},querySelector(){return null;},querySelectorAll(){return [];},focus(){},dataset:{}});
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>nuevo(),createElement:nuevo,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:nuevo(),body:nuevo()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},sessionStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},
  history:{replaceState(){}},setTimeout,clearTimeout,console,gtag(){},requestAnimationFrame(){return 0;},cancelAnimationFrame(){},URL,
  matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=(codigo,datos)=>{ctx.__d=datos;const v=vm.runInContext(codigo,ctx);return v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v;};
let ok=0;const chk=(n,f)=>{f();ok++;console.log('  OK   '+n);};

const ramo=(sigla,bloques)=>({nombre:'Curso '+sigla,sigla,horario:bloques.map(([dias,inicio,fin,extra])=>({dias,inicio,fin,...extra}))});
const L=['L','M','W','J','V'];
const yo={clave:'ana',yo:true,ramos:[ramo('SYN1',[[L,'08:20','09:30'],[L,'12:00','13:00']])]};
const beto={clave:'beto',ramos:[ramo('SYN1',[[L,'08:20','09:30'],[L,'14:00','15:00']])]};
const carla={clave:'carla',ramos:[ramo('SYN2',[[L,'10:00','11:00'],[L,'13:00','14:00']])]};

console.log('\n=== Libres juntos en un día ===');
chk('parte donde cambia quién está, y siempre contigo',()=>{
  assert.deepEqual(run('libresJuntosDia(__d,"L")',[yo,beto,carla]).map(v=>[v.inicio,v.fin,v.claves.join()]),
    [['09:30','11:00','ana,beto'],['11:00','12:00','ana,beto,carla']]);
});
chk('sin tu horario, igual muestra cuándo coinciden los demás',()=>{
  const sinHorario={clave:'ana',yo:true,ramos:[]};
  assert.deepEqual(run('libresJuntosDia(__d,"L")',[sinHorario,beto,carla]).map(v=>[v.inicio,v.fin,v.claves.join()]),[['11:00','13:00','beto,carla']]);
});
chk('una ventana corta no es un plan (mínimo 45 minutos)',()=>{
  assert.equal(run('libresJuntosDia(__d,"L",{desde:10*60+30})',[yo,beto,carla]).map(v=>v.inicio).join(),'11:00');
});
chk('quien no tiene clases ese día no está en la u',()=>{
  assert.equal(run('libresJuntosDia(__d,"S")',[yo,beto,carla]).length,0);
});
chk('una clase «no voy» no ocupa',()=>{
  const conNoVoy={clave:'ana',yo:true,ramos:[ramo('SYN1',[[L,'08:20','09:30'],[L,'10:00','11:00',{noVoy:true}],[L,'12:00','13:00']])]};
  assert.equal(run('libresJuntosDia(__d,"L")',[conNoVoy,beto]).map(v=>v.inicio+'-'+v.fin).join(),'09:30-12:00');
});

console.log('\n=== Próximas ventanas y estudiar juntos ===');
// Un lunes a las 10:00 en Chile (13:00 UTC en verano).
const lunes=(()=>{for(let d=5;d<12;d++){const t=new Date(Date.UTC(2099,0,d,13));if(t.getUTCDay()===1)return t.toISOString();}})();
chk('de hoy en adelante, desde ahora, en orden',()=>{
  const v=run(`proximasLibresJuntos(__d,new Date('${lunes}'))`,[yo,beto,carla]);
  assert.equal(v.length,2);
  assert.equal(v[0].fecha,lunes.slice(0,10));assert.equal(v[0].inicio,'10:00');assert.equal(v[0].fin,'11:00');
  assert.equal(v[1].inicio,'11:00');assert.equal(v[1].claves.length,3);
});
chk('estudiar juntos: la ventana con más gente y, si empatan, la más cercana a la prueba',()=>{
  const miercoles=run(`sumarDiasAgenda('${lunes.slice(0,10)}',2)`);
  const v=run(`mejorLibreAntesDe(__d,{fecha:'${miercoles}',inicio:'09:00'},new Date('${lunes}'))`,[yo,beto,carla]);
  assert.equal(v.fecha,run(`sumarDiasAgenda('${lunes.slice(0,10)}',1)`));assert.equal(v.inicio,'11:00');assert.equal(v.claves.length,3);
});
chk('una prueba que ya pasó no propone nada',()=>{
  assert.equal(run(`mejorLibreAntesDe(__d,{fecha:'2000-01-01'},new Date('${lunes}'))`,[yo,beto]),null);
});

console.log('\n=== Pantalla del grupo ===');
run(`S.ramos=__d.yo;currentUser={id:'u'};`,{yo:yo.ramos});
const filas=[{username:'ana',nombre:'Ana',estado:'miembro',yo:true},{username:'beto',nombre:'Beto',estado:'miembro',ramos:beto.ramos},
  {username:'carla',nombre:'Carla',estado:'miembro',ramos:carla.ramos},{username:'dani',nombre:'Dani',estado:'miembro',ramos:null},{username:'flor',nombre:'Flor',estado:'invitado'}];
chk('Ahora: una frase con quién te juntas y hasta cuándo, y cómo está cada uno',()=>{
  const h=run(`ahoraGrupoHTML({id:'g1',filas:__d},new Date('${lunes}'))`,filas);
  assert.match(h,/<p class="grupo-ahora-etiqueta">Ahora<\/p>/);
  assert.match(h,/Beto y tú están libres hasta las 12:00/,'sigue la ventana mientras sigan los mismos, aunque se sume Carla a las 11');
  assert.match(h,/class="grupo-ahora-tarjeta juntos"/);
  assert.match(h,/<b>Beto<\/b> libre/);assert.match(h,/<b>Carla<\/b> sale 11:00/);assert.match(h,/<b>Dani<\/b> sin horario/);
  assert.ok(h.indexOf('<b>Beto</b>')<h.indexOf('<b>Carla</b>')&&h.indexOf('<b>Carla</b>')<h.indexOf('<b>Dani</b>'),'libres primero');
  assert.ok(!/Flor/.test(h),'una invitación pendiente no es del grupo todavía');
  assert.ok(/data-amigos="grupo-miembro"[^>]*data-user="beto"/.test(h)&&!/data-user="ana"/.test(h),'tocar a otro abre su ficha; tú no eres botón');
  assert.match(h,/Después: <b>[^<]+ 09:30–11:00<\/b> con Beto/,'la próxima vez, otro día (lo de hoy ya está en la frase)');
});
chk('la franja del día: una fila por persona, lo libre en común pintado y se lee sin tocar',()=>{
  const h=run(`franjaGrupoHTML({id:'g1',filas:__d},new Date('${lunes}'))`,filas);
  assert.match(h,/Cuándo coinciden/);
  assert.equal((h.match(/class="grupo-franja-fila"/g)||[]).length,3,'Tú, Beto y Carla; Dani no comparte horario');
  assert.ok(h.indexOf('<b>Tú</b>')<h.indexOf('<b>Beto</b>'),'tú primero');
  assert.equal((h.match(/class="grupo-franja-juntos"/g)||[]).length,2,'9:30–11:00 Tú y Beto; 11:00–12:00 los tres');
  assert.match(h,/class="grupo-franja-ahora"/);
  assert.match(h,/aria-pressed="true">[^<]+</);assert.equal((h.match(/aria-pressed="true"/g)||[]).length,1);
  assert.match(h,/role="img" aria-label="[^:"]+: libres juntos 09:30 a 11:00, Tú y Beto; 11:00 a 12:00, Tú, Beto y Carla"/);
  assert.ok(!/reserva-nueva/.test(h),'no abre Anotar sala (Lucas, 2026-11-22)');
  const otro=run(`sumarDiasAgenda(fechaHorarioChile(Date.parse('${lunes}')),1)`);
  const m=run(`franjaGrupoHTML({id:'g1',filas:__d,franjaFecha:'${otro}'},new Date('${lunes}'))`,filas);
  assert.match(m,new RegExp(`data-fecha="${otro}" aria-pressed="true"`));assert.ok(!/grupo-franja-ahora/.test(m),'la raya de ahora solo hoy');
  assert.equal(run(`franjaGrupoHTML({id:'g1',filas:__d},new Date('${lunes}'))`,[filas[0],filas[3]]),'');
});
chk('libre ahora es estar en la u entre clases; el próximo bloque es el siguiente módulo',()=>{
  const mods={1:['08:20','09:30'],2:['09:40','10:50'],3:['11:00','12:10'],4:['12:20','13:30']};
  const r=run(`libresAhoraYProximo(__d,new Date('${lunes}'),${JSON.stringify(mods)})`,[yo,beto,carla]);
  assert.deepEqual(r.ahora,['ana','beto']);
  assert.equal(r.proximo.modulo,3);assert.equal(r.proximo.inicio,'11:00');
  assert.deepEqual(r.proximo.claves,['beto','carla'],'Ana tiene clase a las 12:00, dentro del módulo 3; Carla está libre de 11:00 a 13:00');
  const sinMod=run(`libresAhoraYProximo(__d,new Date('${lunes}'),null)`,[yo,beto]);
  assert.equal(sinMod.proximo.inicio,'11:00');assert.equal(sinMod.proximo.modulo,null);
});
chk('si nadie más comparte su horario, no aparece',()=>{
  assert.equal(run(`ahoraGrupoHTML({id:'g1',filas:__d})`,[filas[0],filas[3]]),'');
});
chk('Estudiar juntos solo en una prueba compartida contigo',()=>{
  const cal=[{tipo:'prueba',username:'ana',nombre:'Ana',yo:true,fecha:'2099-02-10',inicio:'18:30',titulo:'Prueba 2',detalle:'SYN1'},
    {tipo:'prueba',username:'beto',nombre:'Beto',yo:false,fecha:'2099-02-10',inicio:'18:30',titulo:'Prueba 2',detalle:'SYN1'},
    {tipo:'prueba',username:'carla',nombre:'Carla',yo:false,fecha:'2099-02-12',inicio:null,titulo:'Control',detalle:'SYN2'}];
  const h=run(`calendarioGrupoHTML('g1',__d)`,cal);
  assert.equal((h.match(/data-amigos="grupo-estudiar"/g)||[]).length,1);
});
chk('la lista dice lo próximo del grupo, sin inventar',()=>{
  assert.equal(run('proximoGrupoTexto([])'),'');
  const t=run(`proximoGrupoTexto(__d)`,[{tipo:'reserva',id:'r',username:'beto',fecha:'2099-02-09',inicio:'14:00',fin:'16:00',titulo:'Sala 1'}]);
  assert.match(t,/^Sala .+ a las 14:00$/);
});
chk('Anotar sala acepta día y horas, y los valida',()=>{
  const f=fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8');
  assert.match(f,/function abrirReservaNueva\(id,pre=\{\}\)/);assert.match(f,/pre\.fecha>=hoy&&pre\.fecha<=max/);
  assert.match(f,/abrirReservaNueva\(id,\{fecha:b\.dataset\.fecha,inicio:b\.dataset\.inicio,fin:b\.dataset\.fin\}\)/);
});

chk('sin nadie libre ahora, la frase dice la próxima vez que coinciden',()=>{
  const noche=new Date(new Date(lunes).getTime()+11*3600e3).toISOString();
  const h=run(`ahoraGrupoHTML({id:'g1',filas:__d},new Date('${noche}'))`,filas);
  assert.match(h,/Próximo libre juntos/);assert.match(h,/grupo-ahora-frase">[^<]+ 09:30–11:00 con Beto</);
  assert.ok(!/class="grupo-ahora-tarjeta juntos"/.test(h));
  assert.match(h,/<b>Beto<\/b> ya se fue/);
});
chk('alguien libre mientras tú estás en clases',()=>{
  const ocho=new Date(new Date(lunes).getTime()-90*6e4).toISOString();// 8:30, Ana en clases
  const conLibre=[...filas.slice(0,2),{username:'eli',nombre:'Eli',estado:'miembro',ramos:[ramo('SYN3',[[L,'08:00','08:20'],[L,'10:00','11:00']])]}];
  const h=run(`ahoraGrupoHTML({id:'g1',filas:__d},new Date('${ocho}'))`,conLibre);
  assert.match(h,/Eli está libre ahora/);assert.match(h,/Tú sales de clases a las 09:30/);
});
chk('Lo próximo: la sala o la prueba compartida contigo, con cuánto falta; lo que ya terminó no',()=>{
  const ahora=Date.parse(lunes);
  const hoy=run(`fechaHorarioChile(${ahora})`),manana=run(`sumarDiasAgenda('${hoy}',1)`),en3=run(`sumarDiasAgenda('${hoy}',3)`);
  const cal=[{tipo:'reserva',id:'r0',username:'beto',nombre:'Beto',fecha:hoy,inicio:'08:00',fin:'09:00',titulo:'Sala vieja'},
    {tipo:'prueba',username:'carla',nombre:'Carla',fecha:manana,inicio:'10:00',titulo:'Control solo de Carla',detalle:'SYN2'},
    {tipo:'prueba',username:'ana',nombre:'Ana',yo:true,fecha:en3,inicio:'18:30',titulo:'Prueba 2',detalle:'SYN1'},
    {tipo:'prueba',username:'beto',nombre:'Beto',fecha:en3,inicio:'18:30',titulo:'Prueba 2',detalle:'SYN1'}];
  const h=run(`proximoDestacadoHTML({id:'g1',cal:__d},${ahora})`,cal);
  assert.match(h,/<b>En 3 días<\/b>/);assert.match(h,/Prueba 2/);assert.match(h,/SYN1 · Tú y Beto la tienen/);
  assert.ok(!/Sala vieja|Control solo de Carla/.test(h),'ni lo que terminó ni una prueba que no es tuya');
  assert.equal((h.match(/data-amigos="grupo-estudiar"/g)||[]).length,1,'una sola acción principal');
  const sala=run(`proximoDestacadoHTML({id:'g1',cal:__d},${ahora})`,[...cal,{tipo:'reserva',id:'r1',username:'beto',nombre:'Beto',fecha:manana,inicio:'15:00',fin:'17:00',titulo:'Sala B-12',detalle:'K7Q2'}]);
  assert.match(sala,/<b>Mañana<\/b> · 15:00–17:00/);assert.match(sala,/Código <b>K7Q2<\/b>/);assert.match(sala,/anotada por Beto/);assert.match(sala,/Después: Prueba 2/);
  assert.ok(!/grupo-estudiar/.test(sala));
  assert.equal(run(`proximoDestacadoHTML({id:'g1',cal:[]})`),'','sin plan no hay tarjeta');
});
console.log('\n=== Novedades del grupo ===');
run(`S.ramos=[{id:'r1',nombre:'Curso Uno',sigla:'SYN101',horario:[{dias:['W'],inicio:'10:00',fin:'11:10'}],categorias:[{id:'c1',nombre:'Interrogación 2',peso:25,directNota:true,notas:[]},{id:'c2',nombre:'Controles',peso:20,slots:3,notas:[{id:'n1',slot:0,valor:null}]}],gates:[]}];`);
chk('encuentra tu evaluación por sigla y nombre (I2 = Interrogación 2)',()=>{
  assert.equal(run(`evaluacionParaFecha({ramo:'Otro nombre',sigla:'syn101',nombre:'I2',fecha:'2099-03-04'})?.item.id`),'c1');
  assert.equal(run(`evaluacionParaFecha({ramo:'Curso Uno',sigla:'SYN999',nombre:'Interrogación 2'})`),null,'otra sigla no es tu ramo');
});
chk('el hilo: sala con código, fecha con «Ponerla» si la tienes y quién entró',()=>{
  const nov=[{id:'e1',tipo:'fecha',username:'beto',nombre:'Beto',yo:false,creado:new Date().toISOString(),datos:{ramo:'Curso Uno',sigla:'SYN101',nombre:'Interrogación 2',fecha:'2099-03-04',hora:'18:30'}},
    {id:'e2',tipo:'sala',username:'beto',nombre:'Beto',yo:false,creado:new Date().toISOString(),datos:{reserva:'r9',lugar:'Sala 9',fecha:'2099-03-03',inicio:'12:10',fin:'14:00',codigo:'4821'}},
    {id:'e3',tipo:'fecha',username:'dani',nombre:'Dani',yo:false,creado:new Date().toISOString(),datos:{ramo:'Otro',sigla:'SYN777',nombre:'Control 4',fecha:'2099-03-05',hora:null}},
    {id:'e4',tipo:'union',username:'dani',nombre:'Dani',yo:false,creado:new Date().toISOString(),datos:{}}];
  const h=run(`novedadesGrupoHTML({id:'g1',nov:__d,verAnteriores:true})`,nov);
  assert.match(h,/Fecha nueva · Beto/);assert.match(h,/Sala reservada · Beto/);assert.equal((h.match(/data-amigos="grupo-ponerla"/g)||[]).length,1,'solo donde tienes la evaluación');
  assert.match(h,/Código <b>4821<\/b>/);assert.match(h,/Nuevo en el grupo<\/small><b>Dani<\/b>/);
  run(`S.ramos[0].categorias[0].fecha='2099-03-04';S.ramos[0].categorias[0].hora='18:30';`);
  assert.match(run(`novedadesGrupoHTML({id:'g1',nov:__d})`,nov),/Ya está en tu Agenda/);
});
chk('sin novedades lo dice; «Ponerla» guarda como decisión tuya',()=>{
  assert.match(run(`novedadesGrupoHTML({id:'g1',nov:[]})`),/Todavía no hay novedades/);
  const f=fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8');
  assert.match(f,/marcarFechaUsuario\(actual\.item,f,h\)/);assert.match(f,/rpcAmigos\('grupo_novedades'[^)]*\)\.catch\(\(\)=>null\)/);
});
chk('«Nuevo» marca lo que llegó desde tu última visita, no lo tuyo ni la primera vez',()=>{
  const t=h=>new Date(Date.now()-h*3600e3).toISOString();
  const nov=[{id:'a',tipo:'union',username:'dani',nombre:'Dani',creado:t(40),datos:{}},
    {id:'b',tipo:'union',username:'eli',nombre:'Eli',creado:t(2),datos:{}},
    {id:'c',tipo:'union',username:'ana',nombre:'Ana',yo:true,creado:t(1),datos:{}}];
  const h=run(`novedadesGrupoHTML({id:'g1',nov:__d,vistoAntes:'${t(10)}'})`,nov);
  assert.equal((h.match(/grupo-nuevo-raya/g)||[]).length,1);
  assert.ok(h.indexOf('grupo-nuevo-raya')<h.indexOf('<b>Eli</b>'));
  assert.ok(!/<b>Dani<\/b>/.test(h)&&/data-amigos="grupo-anteriores"[^>]*>Ver 2 anteriores/.test(h),'lo ya visto queda detrás de «Ver anteriores»');
  const todo=run(`novedadesGrupoHTML({id:'g1',nov:__d,vistoAntes:'${t(10)}',verAnteriores:true})`,nov);
  assert.match(todo,/<b>Dani<\/b>/);assert.ok(!/grupo-anteriores/.test(todo));
  assert.ok(!/grupo-nuevo-raya/.test(run(`novedadesGrupoHTML({id:'g1',nov:__d,vistoAntes:null})`,nov)),'la primera visita no marca todo como nuevo');
});
chk('lo que ya pasó sale del hilo; lo vigente queda aunque ya lo hayas visto',()=>{
  const ahora=Date.parse(lunes),hoy=run(`fechaHorarioChile(${ahora})`),ayer=run(`sumarDiasAgenda('${hoy}',-1)`),manana=run(`sumarDiasAgenda('${hoy}',1)`);
  const c=new Date(ahora-3600e3).toISOString();
  assert.equal(run(`novedadVigente(__d,${ahora})`,{tipo:'sala',creado:c,datos:{fecha:ayer,inicio:'10:00',fin:'12:00'}}),false);
  assert.equal(run(`novedadVigente(__d,${ahora})`,{tipo:'sala',creado:c,datos:{fecha:hoy,inicio:'08:00',fin:'09:00'}}),false,'la sala de hoy que ya terminó');
  assert.equal(run(`novedadVigente(__d,${ahora})`,{tipo:'sala',creado:c,datos:{fecha:manana,inicio:'15:00',fin:'17:00'}}),true);
  assert.equal(run(`novedadVigente(__d,${ahora})`,{tipo:'fecha',creado:c,datos:{fecha:hoy}}),true,'la prueba de hoy sigue');
  assert.equal(run(`novedadVigente(__d,${ahora})`,{tipo:'union',creado:new Date(ahora-8*864e5).toISOString(),datos:{}}),false);
  const sinNada=run(`novedadesGrupoHTML({id:'g1',nov:__d},${ahora})`,[{id:'x',tipo:'sala',creado:c,datos:{fecha:ayer,fin:'12:00'}}]);
  assert.match(sinNada,/Todavía no hay novedades/);
});
chk('la lista y la pestaña cuentan lo nuevo de cada grupo',()=>{
  const t=h=>new Date(Date.now()-h*3600e3).toISOString();
  const nov=[{id:'b',tipo:'union',username:'eli',nombre:'Eli Soto',creado:t(2),datos:{}},{id:'c',tipo:'union',username:'ana',nombre:'Ana',yo:true,creado:t(1),datos:{}},
    {id:'a',tipo:'union',username:'dani',nombre:'Dani',creado:t(100),datos:{}}];
  const x=run(`nuevasDeGrupo('g1',__d)`,nov);
  assert.equal(x.n,1,'sin visita guardada: lo de otros de los últimos tres días, nunca lo tuyo');
  assert.equal(run(`textoNovedadCorta(__d)`,x.ultima),'Eli se unió al grupo');
  assert.match(run(`textoNovedadCorta(__d)`,{tipo:'sala',nombre:'Beto',datos:{lugar:'Sala 9',fecha:'2099-03-03',inicio:'12:10'}}),/^Beto anotó Sala 9 para el /);
});
chk('«Voy» en la sala: quiénes van, tu respuesta marcada y sin SQL no aparece',()=>{
  const ev={tipo:'reserva',id:'r1',username:'beto',nombre:'Beto',yo:false};
  assert.equal(run(`asistenciaSalaHTML({id:'g1',asist:null},__d)`,ev),'','sin amigos_grupo_asistencia.sql no hay botones');
  const nadie=run(`asistenciaSalaHTML({id:'g1',asist:[]},__d)`,ev);
  assert.match(nadie,/Va Beto</,'quien anotó la sala cuenta como que va, y una sola persona va en singular');assert.equal((nadie.match(/aria-pressed="true"/g)||[]).length,0);
  const solo=run(`asistenciaSalaHTML({id:'g1',asist:[{reserva:'r1',username:'dani',nombre:'Dani',va:false}]},__d)`,ev);
  assert.match(solo,/Va Beto · 1 no puede/);
  const h=run(`asistenciaSalaHTML({id:'g1',asist:[{reserva:'r1',yo:true,va:true},{reserva:'r1',username:'carla',nombre:'Carla',va:true},{reserva:'r1',username:'dani',nombre:'Dani',va:false},{reserva:'otra',username:'eli',nombre:'Eli',va:true}]},__d)`,ev);
  assert.match(h,/data-va="true" aria-pressed="true">Voy</);assert.match(h,/data-va="false" aria-pressed="false">No puedo</);
  assert.match(h,/Van tú, Beto y Carla · 1 no puede/);assert.ok(!/Eli/.test(h),'solo las respuestas de esta sala');
  const mia=run(`asistenciaSalaHTML({id:'g1',asist:[]},__d)`,{...ev,yo:true,username:'ana'});
  assert.match(mia,/Vas tú/);assert.match(mia,/data-va="true" aria-pressed="true"/,'si la anotaste tú, cuentas como que vas');
});
console.log(`\nPASS: ${ok}`);
