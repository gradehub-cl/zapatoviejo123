require('./fijar-fecha')('2026-12-22'); // datos de 2026-2: no depende del día en que corra
// «Solo este día» (Martín, 2026-12-03): no ir a una clase o cambiarle el día,
// la hora o la sala UNA fecha, sin tocar las demás semanas. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const raiz=path.join(__dirname,'..'),disco=new Map(),elementos=new Map();
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return nodo()},querySelectorAll(){return[]},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const porId=id=>{if(!elementos.has(id))elementos.set(id,nodo());return elementos.get(id);};
const ctx={console,Intl,URL,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
 document:{getElementById:porId,createElement:nodo,querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},documentElement:nodo(),body:nodo()},
 localStorage:{getItem:k=>disco.get(k)??null,setItem:(k,v)=>disco.set(k,v),removeItem:k=>disco.delete(k)},
 navigator:{},location:{origin:'',pathname:'',hash:'',reload(){}},setTimeout:()=>0,clearTimeout(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx),js=x=>JSON.parse(JSON.stringify(x));
const ramo=(id,horario)=>({id,nombre:'Curso sintético '+id,creditos:10,categorias:[{id:'eval-'+id,nombre:'Evaluación sintética',peso:100,notas:[]}],horario});
const estado=rs=>run('normalize')({...run('freshState')(),tenant:'uc',onboardingDone:true,ramos:rs});
// Martes y jueves 10:00–11:20. El jueves 2026-12-03 y el martes 2026-12-08 son de la clase.
ctx.__s=estado([ramo('a',[{dias:['M','J'],inicio:'10:00',fin:'11:20',sala:'K201',tipo:'Cátedra'}]),ramo('b',[{dias:['V'],inicio:'08:20',fin:'09:30',sala:'',tipo:''}])]);
run('S=__s');
const id=run('S.ramos[0].horario[0].id');
const clases=f=>js(run(`clasesDeFechaHorario(S.ramos,'${f}')`)).map(c=>[c.ramo.id,c.inicio,c.fin,c.sala,c.noVoy,c.original]);
const bloque=()=>js(run('S.ramos[0].horario[0]'));

// Sin cambios, el campo no existe y cada fecha sale como siempre.
assert.equal(Object.hasOwn(bloque(),'cambios'),false,'sin cambios no se agrega el campo');
assert.deepEqual(clases('2026-12-03'),[['a','10:00','11:20','K201',false,'2026-12-03']]);
assert.deepEqual(clases('2026-12-02'),[],'un miércoles no hay clase');

// No voy ese día: solo esa fecha; la semana siguiente va.
assert.equal(run(`cambiarDiaHorario('a','${id}','2026-12-03',{noVoy:true})`),true);
assert.deepEqual(bloque().cambios,{'2026-12-03':{noVoy:true}});
assert.equal(bloque().id,id,'el cambio de un día no cambia el id de la clase');
assert.equal(clases('2026-12-03')[0][4],true);assert.equal(clases('2026-12-10')[0][4],false,'el jueves siguiente va');
let r=js(run("resumenHorarioClases(S.ramos,new Date('2026-12-03T12:00:00Z'))"));
assert.deepEqual(r.clasesHoy,[],'la clase a la que no va ese día no sale en Hoy ni en el widget');
assert.equal(r.clasesProximas.some(c=>c.fecha==='2026-12-08'&&c.ramoId==='a'),true,'el martes siguiente sí sale');

// Cambiar la hora y la sala ese día.
assert.equal(run(`cambiarDiaHorario('a','${id}','2026-12-03',{fecha:'2026-12-03',inicio:'15:00',fin:'16:20',sala:'B12'})`),true);
assert.deepEqual(bloque().cambios,{'2026-12-03':{inicio:'15:00',fin:'16:20',sala:'B12'}},'la misma fecha no se guarda como traslado');
assert.deepEqual(clases('2026-12-03'),[['a','15:00','16:20','B12',false,'2026-12-03']]);
r=js(run("resumenHorarioClases(S.ramos,new Date('2026-12-03T12:00:00Z'))"));
assert.deepEqual(r.clasesHoy.map(c=>[c.inicio,c.fin,c.sala]),[['15:00','16:20','B12']],'Hoy y el widget usan la hora de ese día');

// Moverla a otro día: sale en el viernes y no en el jueves.
assert.equal(run(`cambiarDiaHorario('a','${id}','2026-12-03',{fecha:'2026-12-04',inicio:'12:00',fin:'13:20',sala:'K201'})`),true);
assert.deepEqual(bloque().cambios,{'2026-12-03':{inicio:'12:00',fin:'13:20',fecha:'2026-12-04'}},'la sala de siempre no se repite');
assert.deepEqual(clases('2026-12-03'),[]);
assert.deepEqual(clases('2026-12-04').map(c=>c[0]+c[1]+c[5]).sort(),['a12:002026-12-03','b08:202026-12-04']);
const semana=run("bloquesSemanaHorario(S.ramos,'2026-11-30')");
assert.equal((semana.get('J')||[]).length,0);assert.equal(semana.get('V').length,2,'la semana muestra la clase en el día nuevo');
assert.equal(run("bloquesSemanaHorario(S.ramos,'2026-12-07')").get('J').length,1,'la semana siguiente queda como siempre');
r=js(run("resumenHorarioClases(S.ramos,new Date('2026-12-04T10:00:00Z'))"));
assert.equal(new Set(r.clasesHoy.map(c=>c.id)).size,2,'cada clase del día tiene su propio id');

// Un cambio igual a la clase de siempre, o null, vuelve al horario normal.
assert.equal(run(`cambiarDiaHorario('a','${id}','2026-12-03',{fecha:'2026-12-03',inicio:'10:00',fin:'11:20',sala:'K201'})`),true);
assert.equal(Object.hasOwn(bloque(),'cambios'),false,'sin diferencias no queda nada guardado');
run(`cambiarDiaHorario('a','${id}','2026-12-03',{noVoy:true})`);
assert.equal(run(`cambiarDiaHorario('a','${id}','2026-12-03',null)`),true);assert.equal(Object.hasOwn(bloque(),'cambios'),false);

// Lo que no vale no se guarda.
assert.equal(run(`cambiarDiaHorario('a','${id}','2026-12-02',{noVoy:true})`),false,'un día que no es de la clase');
assert.equal(run(`cambiarDiaHorario('a','${id}','2026-12-03',{inicio:'12:00',fin:'11:00'})`),false,'fin antes del inicio');
assert.equal(run(`cambiarDiaHorario('a','${id}','2026-12-03',{fecha:'2026-02-30',inicio:'10:00',fin:'11:00'})`),false,'una fecha que no existe');
assert.equal(run(`cambiarDiaHorario('a','no-existe','2026-12-03',{noVoy:true})`),false);
assert.equal(Object.hasOwn(bloque(),'cambios'),false);

// La normalización conserva lo válido, bota lo raro y no bota la clase.
const sucio=js(run('S'));
sucio.ramos[0].horario[0].cambios={'2026-12-03':{noVoy:true},'2026-12-02':{noVoy:true},'no-es-fecha':{noVoy:true},'2026-12-08':{inicio:'25:00',fin:'26:00'},'2026-12-10':{inicio:'09:00',fin:'10:00',fecha:'2026-12-11',sala:'  Sala 1  ',otro:1}};
const limpio=run('normalize')(sucio).ramos[0].horario[0];
assert.deepEqual(js(limpio.cambios),{'2026-12-03':{noVoy:true},'2026-12-10':{inicio:'09:00',fin:'10:00',fecha:'2026-12-11',sala:'Sala 1'}});
const raro=js(run('S'));raro.ramos[0].horario[0].cambios='sí';
assert.equal(Object.hasOwn(run('normalize')(raro).ramos[0].horario[0],'cambios'),false);assert.equal(run('normalize')(raro).ramos[0].horario.length,1);
const muchos=js(run('S'));muchos.ramos[0].horario[0].cambios={};
for(let i=0;i<60;i++){const f=new Date(Date.UTC(2026,0,6+7*i,12)).toISOString().slice(0,10);muchos.ramos[0].horario[0].cambios[f]={noVoy:true};}
const podado=Object.keys(run('normalize')(muchos).ramos[0].horario[0].cambios);
assert.equal(podado.length,40,'tope de 40 fechas por clase');assert.equal(podado[39],'2027-02-23','quedan las más nuevas');

// Cambiar los días de la clase bota los cambios de días que ya no son suyos.
run(`cambiarDiaHorario('a','${id}','2026-12-03',{noVoy:true})`);run(`cambiarDiaHorario('a','${id}','2026-12-08',{noVoy:true})`);
const soloMartes=js(run('copiarHorario')([{...bloque(),dias:['M']}]))[0];
assert.deepEqual(soloMartes.cambios,{'2026-12-08':{noVoy:true}});
// «No voy» de todas las semanas no toca los cambios de un día, y la foto nueva los conserva.
assert.equal(run(`marcarNoVoyHorario('a','${id}',true)`),true);assert.deepEqual(Object.keys(bloque().cambios),['2026-12-03','2026-12-08']);
run(`marcarNoVoyHorario('a','${id}',false)`);
const foto=js(run('conservarNoVoyHorario')([bloque()],[{dias:['M','J'],inicio:'10:00',fin:'11:20',sala:'Otra',tipo:'Cátedra'}]));
assert.deepEqual(Object.keys(foto[0].cambios),['2026-12-03','2026-12-08'],'la misma clase de la foto nueva conserva sus cambios');

// Dos dispositivos: uno cambia un día y el otro, otro día. La fusión deja los dos.
const base=js(run('S')),local=js(base),nube=js(base);
local.ramos[0].horario[0].cambios['2026-12-10']={noVoy:true};nube.ramos[0].horario[0].cambios['2026-12-15']={inicio:'12:00',fin:'13:00'};
const fusion=run('fusionarSync')(base,local,nube).ramos[0].horario[0].cambios;
assert.deepEqual(Object.keys(js(fusion)).sort(),['2026-12-03','2026-12-08','2026-12-10','2026-12-15']);

// Guardar y recargar: lo que se escribió en gradehub_v1 vuelve igual.
run('save()');
const guardado=JSON.parse(disco.get('gradehub_v1'));
assert.deepEqual(run('normalize')(guardado).ramos[0].horario[0].cambios,guardado.ramos[0].horario[0].cambios);

// La pantalla: la clase movida lleva su fecha original y su marca; y la hoja de la clase trae «solo este día».
const html=run("horarioSemanaHTML(S.ramos,new Date('2026-12-03T15:00:00Z'))");
assert.match(html,/horario-semana-clase no-voy" data-horario-ramo="a" data-horario-bloque="[^"]+" data-horario-fecha="2026-12-03"/);
run(`cambiarDiaHorario('a','${id}','2026-12-03',{fecha:'2026-12-04',inicio:'12:00',fin:'13:20'})`);
assert.match(run("horarioSemanaHTML(S.ramos,new Date('2026-12-03T15:00:00Z'))"),/horario-semana-clase cambiada" data-horario-ramo="a" data-horario-bloque="[^"]+" data-horario-fecha="2026-12-03"[^>]*aria-label="[^"]*Viernes de 12:00 a 13:20[^"]*cambiada solo este día"/);
assert.match(run("diaAgendaHTML('2026-12-04',new Date('2026-12-03T15:00:00Z'))"),/12:00–13:20 · K201 · Solo este día/);
ctx.document.querySelector=()=>nodo();
// Regla nueva (Martín, 2026-12-22): «solo este día» va a la web y a la app por igual.
const hojaSoloEsteDia=/Solo el vie 4 de diciembre[\s\S]*Voy este día[\s\S]*Volver al horario de siempre[\s\S]*Todas las semanas/;
run(`abrirClaseHorario('a','${id}',null,'2026-12-03')`);
assert.match(porId('modal-content').innerHTML,hojaSoloEsteDia,'en la web la hoja también trae «solo este día»');
porId('modal-content').innerHTML='';
run(`abrirClaseHorario('a','${id}',null)`);
assert.equal(/Solo el/.test(porId('modal-content').innerHTML),false,'sin fecha queda solo lo de siempre');
assert.match(porId('modal-content').innerHTML,/Voy a esta clase/);
porId('modal-content').innerHTML='';
run("S.tipoCuenta='profesor'");run(`abrirClaseHorario('a','${id}',null,'2026-12-03')`);run("delete S.tipoCuenta");
assert.equal(/Solo el/.test(porId('modal-content').innerHTML),false,'una cuenta de profesor no recibe «solo este día»');
ctx.window.Capacitor={isNativePlatform:()=>true};
run(`abrirClaseHorario('a','${id}',null,'2026-12-03')`);
assert.match(porId('modal-content').innerHTML,hojaSoloEsteDia);
// «Falté a esta clase» (2027-01-02): se marca tocando la clase, cuenta una sola
// vez y se puede deshacer. El total sigue siendo `cantidad`.
ctx.__f=estado([ramo('z',[{dias:['M','J'],inicio:'10:00',fin:'11:20',sala:'K201',tipo:'Cátedra'}])]);run('S=__f');
const faltasZ=()=>js(run('S.ramos[0].faltas'));
assert.equal(run("marcarFaltaClase('z','2026-12-03T10:00',true)"),true);
assert.deepEqual(faltasZ(),{activo:true,cantidad:1,limite:null,fechas:{'2026-12-03T10:00':true}},'enciende el contador y suma una');
assert.equal(run("marcarFaltaClase('z','2026-12-03T10:00',true)"),false,'la misma clase no suma dos veces');
assert.equal(faltasZ().cantidad,1);
assert.equal(run("marcarFaltaClase('z','cualquier cosa',true)"),false);
// Dos equipos marcan clases distintas: al juntarse quedan las dos, también en la cuenta.
{const b0=js(run('S')),l=js(b0),n=js(b0);
l.ramos[0].faltas={...l.ramos[0].faltas,cantidad:2,fechas:{...l.ramos[0].faltas.fechas,'2026-12-08T10:00':true}};
n.ramos[0].faltas={...n.ramos[0].faltas,cantidad:2,fechas:{...n.ramos[0].faltas.fechas,'2026-12-10T10:00':true}};
const junto=js(run('normalize')(run('fusionarSync')(b0,l,n))).ramos[0].faltas;
assert.equal(junto.cantidad,3);assert.equal(Object.keys(junto.fechas).length,3);}
assert.equal(run("marcarFaltaClase('z','2026-12-03T10:00',false)"),true);
assert.deepEqual(faltasZ(),{activo:true,cantidad:0,limite:null},'deshacer deja la cuenta como estaba');
// Las faltas anotadas a mano se conservan, y apagado sigue desde donde estaba.
run("S.ramos[0].faltas={activo:false,cantidad:3,limite:4}");run("marcarFaltaClase('z','2026-12-08T10:00',true)");
assert.deepEqual(faltasZ(),{activo:true,cantidad:4,limite:4,fechas:{'2026-12-08T10:00':true}});
assert.match(run("diaAgendaHTML('2026-12-08',new Date('2026-12-09T15:00:00Z'))"),/Faltaste · 10:00–11:20/);
run("abrirClaseHorario('z',S.ramos[0].horario[0].id,null,'2026-12-08')");
assert.match(porId('modal-content').innerHTML,/Falté a esta clase<small[^>]*>Llevas 4 faltas\. Llegaste al máximo de 4\.[\s\S]*data-falte checked/);
assert.equal(/Voy este día/.test(porId('modal-content').innerHTML),false,'si faltó no pregunta si va');
run("abrirClaseHorario('z',S.ramos[0].horario[0].id,null,'2099-12-01')");
assert.equal(/Falté a esta clase/.test(porId('modal-content').innerHTML),false,'una clase que no ha empezado no se puede marcar');
assert.equal(run("claseYaEmpezo('2026-12-08','10:00',new Date('2026-12-08T12:59:00Z'))"),false);
assert.equal(run("claseYaEmpezo('2026-12-08','10:00',new Date('2026-12-08T13:00:00Z'))"),true);
// Feriado (2026-12-21): el viernes 25 de diciembre no hay clase de siempre,
// ni en el widget ni en la semana; una que la persona cambió ese día sí sale.
ctx.__f=estado([ramo('f',[{dias:['V'],inicio:'08:20',fin:'09:30',sala:'A1',tipo:'Cátedra'}])]);run('S=__f');
assert.equal(run("feriadoHorario('2026-12-25')"),'Navidad');assert.equal(run("feriadoHorario('2026-12-18')"),null);
assert.deepEqual(js(run("clasesDeFechaHorario(S.ramos,'2026-12-25')")),[],'Navidad sin clases');
assert.equal(js(run("clasesDeFechaHorario(S.ramos,'2026-12-18')")).length,1,'el viernes anterior sí');
assert.equal(js(run("resumenHorarioClases(S.ramos,new Date('2026-12-24T12:00:00-03:00'))")).clasesProximas.some(c=>c.fecha==='2026-12-25'),false,'el widget no la anuncia');
run("S.ramos[0].horario[0].cambios={'2026-12-25':{inicio:'10:00',fin:'11:00'}}");
assert.deepEqual(js(run("clasesDeFechaHorario(S.ramos,'2026-12-25')")).map(c=>c.inicio),['10:00'],'cambiada ese día, sale');
run("S.ramos[0].horario[0].cambios={'2026-12-18':{fecha:'2026-12-25',inicio:'08:20',fin:'09:30'}}");
assert.deepEqual(js(run("clasesDeFechaHorario(S.ramos,'2026-12-25')")).map(c=>c.original),['2026-12-18'],'movida al feriado, sale');
run("delete S.ramos[0].horario[0].cambios");
assert.match(run("diaAgendaHTML('2026-12-25',new Date('2026-12-25T10:00:00-03:00'))"),/Feriado · Navidad\. No hay clases\./);
assert.doesNotMatch(run("diaAgendaHTML('2026-12-25',new Date('2026-12-25T10:00:00-03:00'))"),/Nada agendado/);

console.log('PASS horario solo este día: no voy, hora, sala, traslado, vuelta, validación, poda, foto, fusión, guardado y pantalla');
