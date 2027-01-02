// Oferta de secciones fuera de la UC (UAndes FCEE): cada carrera ve solo sus
// programas, los módulos son los de la UAndes (50 min) y el armador propone
// horarios sin topes. Siglas, ramos y profesores INVENTADOS.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const raiz=path.join(__dirname,'..');
function elemento(){return {innerHTML:'',textContent:'',value:'',disabled:false,checked:true,dataset:{},style:{setProperty(){}},
  classList:{add(){},remove(){},contains(){return true}},addEventListener(){},appendChild(){},focus(){},remove(){},
  setAttribute(){},removeAttribute(){},querySelector(){return null}};}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>elemento(),querySelector:()=>elemento(),querySelectorAll:()=>[],
    createElement:elemento,addEventListener(){},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},
  location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const j=x=>JSON.parse(JSON.stringify(x));

// Programación sintética con la forma de oferta-uandes.js.
const cl=(dia,modulo,tipo='CLAS')=>({tipo,dias:[dia],modulo});
ctx.OFERTA_UANDES={periodo:'2027-1',fuente:'https://ejemplo.invalid/',actualizada:'2026-12-16',
  programas:{MN:'Ing. Comercial, malla nueva',MA:'Ing. Comercial, malla antigua',EAI:'International Business'},
  secciones:[
    {nrc:9001,sigla:'ZZA1000',seccion:1,nombre:'Ramo Ficticio Uno',creditos:5,profesores:['Docente Uno'],programas:['MN'],horario:[cl('L',1),cl('L',2)],examen:'2027-06-30',requisitos:['Ramo Previo']},
    {nrc:9002,sigla:'ZZA1000',seccion:2,nombre:'Ramo Ficticio Uno',creditos:5,profesores:['Docente Dos'],programas:['MN'],horario:[cl('M',1),cl('M',2)],sinCupos:true},
    {nrc:9003,sigla:'ZZB2000',seccion:1,nombre:'Ramo Ficticio Dos',creditos:5,profesores:[],programas:['MN','EAI'],horario:[cl('L',1),cl('L',2),cl('V',6,'AYU')]},
    {nrc:9004,sigla:'ZZC3000',seccion:1,nombre:'Ramo Ficticio Tres',creditos:5,profesores:[],programas:['EAI'],horario:[cl('J',12),cl('J',13)]},
    {nrc:9005,sigla:'ZZD4000',seccion:1,nombre:'Ramo Ficticio Uno',creditos:5,profesores:[],programas:['MA'],horario:[cl('W',3)]},
  ]};

const com=ctx.ofertaSeccionesDe({tenant:'uandes',carrera:'COM-UA'});
const ib=ctx.ofertaSeccionesDe({tenant:'uandes',carrera:'UA-INTERNATIONAL-BUSINESS'});
assert.ok(com&&ib,'Ing. Comercial e International Business tienen oferta');
assert.equal(ctx.ofertaSeccionesDe({tenant:'uandes',carrera:'MED-UA'}),null,'Medicina sigue a mano');
assert.equal(ctx.ofertaSeccionesDe({tenant:'uc',carrera:'Ingeniería'}),null,'la UC sigue con BuscaCursos');
assert.deepEqual(j(ctx.ofertaSeccionesDe({tenant:'uandes',carrera:'UA-BACHILLERATO-DE-INGENIERIA-COMERCIAL'}).programas),['MN']);

const d=ctx.OFERTA_UANDES;
// Cada carrera, solo sus programas.
assert.deepEqual(j(ctx.ofertaSeccionesRamos(d,ib).map(r=>r.sigla)),['ZZB2000','ZZC3000']);
const ramosCom=j(ctx.ofertaSeccionesRamos(d,com));
assert.deepEqual(ramosCom.map(r=>r.sigla),['ZZA1000','ZZB2000','ZZD4000']);
assert.equal(ramosCom.find(r=>r.sigla==='ZZD4000').nota,'Ing. Comercial, malla antigua','dos mallas: se dice cuál');
assert.equal(ctx.ofertaSeccionesRamos(d,ib)[0].nota,'','una sola malla: sin nota');
// Buscar por nombre sin tildes ni mayúsculas, o por sigla.
assert.deepEqual(j(ctx.ofertaSeccionesBuscar(d,com,'ficticio uno').map(r=>r.sigla)),['ZZA1000','ZZD4000']);
assert.deepEqual(j(ctx.ofertaSeccionesBuscar(d,com,'zzb').map(r=>r.sigla)),['ZZB2000']);
assert.deepEqual(j(ctx.ofertaSeccionesBuscar(d,com,'ficticio',['ZZA1000']).map(r=>r.sigla)),['ZZB2000','ZZD4000'],'lo ya elegido no se repite');
assert.deepEqual(j(ctx.ofertaSeccionesDeMalla(d,ib,['Ramo ficticio dos','Ramo que no está']).map(r=>r.sigla)),['ZZB2000']);
assert.deepEqual(j(ctx.ofertaSeccionesDeMalla(d,com,['Ramo Ficticio Uno']).map(r=>r.sigla)),['ZZA1000'],'mismo nombre en dos mallas: la primera de la carrera');

// Filas con la forma de la RPC de la UC y el tenant de la UAndes.
const filas=j(ctx.ofertaSeccionesFilas(d,com,'2027-1','ZZA1000'));
assert.equal(filas.length,2);
assert.equal(filas[0].tenant,'uandes');
assert.equal(filas[1].vacantes_disponibles,0,'sin cupos según la facultad');
assert.equal(filas[0].vacantes_disponibles,null,'cupos desconocidos: sin aviso');
assert.deepEqual(j(ctx.ofertaSeccionesFilas(d,com,'2027-2','ZZA1000')),[],'otro período: nada');
assert.deepEqual(j(ctx.ofertaSeccionesFilas(d,ib,'2027-1','ZZA1000')),[],'NRC de otro programa: nada');

// Módulos 12 y 13 de la UAndes existen (en la UC no): el bloque no se pierde.
const tres=j(ctx.armadorBloquesSeccion(ctx.ofertaSeccionesFilas(d,ib,'2027-1','ZZC3000')[0]));
assert.equal(tres.incompleto,false);
assert.deepEqual(tres.bloques.map(b=>b.dia+b.modulo),['J12','J13']);

// El armador evita el tope de ZZA1000 secc. 1 con ZZB2000 y avisa la sección sin cupos.
const todas=[...ctx.ofertaSeccionesFilas(d,com,'2027-1','ZZA1000'),...ctx.ofertaSeccionesFilas(d,com,'2027-1','ZZB2000')];
const r=j(ctx.armarHorarios(todas,['ZZA1000','ZZB2000'],{}));
assert.equal(r.combinaciones.length,1,'secc. 1 topa: queda solo la secc. 2');
assert.equal(r.combinaciones[0].ramos.find(x=>x.sigla==='ZZA1000').secciones[0].nrc,9002);
assert.ok(r.combinaciones[0].avisos.some(a=>a.tipo==='sin_cupos'));

// Lo generado calza con los módulos de la UAndes y con lo que guarda un plan.
const gen={};vm.createContext(gen);
vm.runInContext(fs.readFileSync(path.join(raiz,'oferta-uandes.js'),'utf8')+';globalThis.O=OFERTA_UANDES;',gen);
assert.match(gen.O.periodo,/^\d{4}-[12]$/);
assert.ok(gen.O.secciones.length>50,'la programación trae secciones');
const modulos=ctx.armadorModulosValidos('uandes');
for(const s of gen.O.secciones){
  assert.match(s.sigla,/^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$/,s.sigla+' es una sigla que se puede guardar');
  assert.ok(Number.isInteger(s.nrc)&&s.nrc>0&&Number.isInteger(s.seccion)&&s.seccion>0);
  for(const h of s.horario)assert.ok(modulos[h.modulo]&&h.dias.every(x=>'LMWJVS'.includes(x)),`${s.sigla} módulo ${h.modulo}`);
  assert.ok(s.programas.every(p=>gen.O.programas[p]));
}

// ── FEN: sin NRC, siglas sin «EN», vacantes y requisitos solo para Ing. Comercial ──
ctx.OFERTA_FEN={periodo:'2027-1',fuente:'https://ejemplo.invalid/',actualizada:'2027-01-02',programas:{IC:'',OTRA:'Sin vacantes para Ingeniería Comercial'},
  secciones:[
    {nrc:500000001,sigla:'ZZA1005',seccion:1,nombre:'Gestión y Ficticia',creditos:6,profesores:[],programas:['IC'],horario:[cl('L',9),cl('W',10),cl('V',1,'AYU')],solemne:{fecha:'2027-05-04',inicio:'12:00',fin:'15:00'},requisitos:['Ramo Previo']},
    {nrc:500000002,sigla:'ZZB1005',seccion:1,nombre:'Otro Ficticio',creditos:6,profesores:[],programas:['OTRA'],horario:[cl('M',1)],solemne:{fecha:'2027-05-04',inicio:'14:00',fin:'17:00'}},
    {nrc:500000003,sigla:'ZZC1005',seccion:1,nombre:'Tercero Ficticio',creditos:6,profesores:[],programas:['IC'],horario:[cl('J',1)],solemne:{fecha:'2027-05-04',inicio:'15:00',fin:'18:00'}},
  ]};
const ic=ctx.ofertaSeccionesDe({tenant:'fen',carrera:'IC'}),ca=ctx.ofertaSeccionesDe({tenant:'fen',carrera:'UCH-CA-2026'}),df=ctx.OFERTA_FEN;
assert.ok(ic&&ca);
assert.equal(ctx.ofertaSeccionesDe({tenant:'fen',carrera:'UCH-PLAN-COMUN'}),null,'el resto de la U. de Chile sigue a mano');
assert.equal(ctx.ofertaSeccionesFilas(df,ic,'2027-1','ZZB1005')[0].vacantes_disponibles,0,'sin vacantes para Ing. Comercial');
assert.equal(ctx.ofertaSeccionesFilas(df,ca,'2027-1','ZZB1005')[0].vacantes_disponibles,null,'de otra carrera no sabemos');
assert.deepEqual(j(ctx.ofertaSeccionesFilas(df,ca,'2027-1','ZZA1005')[0].requisitos),[],'los requisitos leídos son los de Ing. Comercial');
assert.deepEqual(j(ctx.ofertaSeccionesRamos(df,ca).map(r=>r.nota)),['','','']);
assert.equal(ctx.ofertaSeccionesRamos(df,ic).find(r=>r.sigla==='ZZB1005').nota,'Sin vacantes para Ingeniería Comercial');
for(const q of ['ENZZA1005','zza1005','gestion ficticia'])assert.deepEqual(j(ctx.ofertaSeccionesBuscar(df,ic,q).map(r=>r.sigla)),['ZZA1005'],q);
assert.deepEqual(j(ctx.ofertaSeccionesDeMalla(df,ic,['Gestión y Ficticias']).map(r=>r.sigla)),['ZZA1005'],'plural de la malla');
const cruces=j(ctx.ofertaSolemnesCruzadas(['ZZA1005','ZZB1005','ZZC1005'].map(s=>ctx.ofertaSeccionesFilas(df,ca,'2027-1',s)[0])));
assert.deepEqual(cruces.map(x=>x.siglas),[['ZZA1005','ZZB1005'],['ZZB1005','ZZC1005']],'12–15 con 15–18 no se cruzan');
// Los módulos 9 y 10 existen y el NRC inventado nunca se muestra.
vm.runInContext("S.tenant='fen';S.carrera='IC'",ctx);
assert.equal(ctx.armadorBloquesSeccion(ctx.ofertaSeccionesFilas(df,ic,'2027-1','ZZA1005')[0]).incompleto,false);
assert.equal(ctx.ofertaSinNrc(),true);
assert.equal(ctx.proximoNrcBoton(500000001,'ZZA1005',1),'');
const plan={id:'x',nombre:'Plan A',periodo:'2027-1',ramos:[{sigla:'ZZA1005',nombre:'Uno',seccion:1,nrc:500000001,profesores:[]}],bloques:[],inscritos:[]};
assert.doesNotMatch(ctx.armaHorarioInscripcionHTML(plan),/NRC|>[^<]*500000001/);
vm.runInContext("S.tenant='uandes';S.carrera='COM-UA'",ctx);
assert.match(ctx.proximoNrcBoton(9001,'ZZA1000',1),/NRC 9001/,'la UAndes sigue con su NRC');
// Un plan a mano de la FEN hecho en la grilla por horas sigue a la misma hora.
const movido=j(ctx.armadorManualPlanAlDia({manual:true,tabla:'horas',bloques:[{sigla:'A',dia:'L',modulo:1},{sigla:'B',dia:'M',modulo:9}]},{tenant:'fen',carrera:'IC'}));
assert.deepEqual([movido.tabla,...movido.bloques.map(b=>b.dia+b.modulo)],['uchile-fen','L1','M7']);

// Lo generado para la FEN se puede guardar y cae en sus bloques.
vm.runInContext(fs.readFileSync(path.join(raiz,'oferta-fen.js'),'utf8')+';globalThis.F=OFERTA_FEN;',gen);
assert.ok(gen.F.secciones.length>300);
assert.equal(new Set(gen.F.secciones.map(s=>s.nrc)).size,gen.F.secciones.length,'un número por sección');
const deFen=vm.runInContext('BLOQUES_HORARIO["uchile-fen"].bloques.length',ctx);
for(const s of gen.F.secciones){
  assert.ok(ctx.siglaRamoValida(s.sigla),s.sigla);
  assert.ok(Number.isInteger(s.nrc)&&s.nrc>0&&s.nrc<=999999999);
  assert.ok(s.horario.every(h=>h.modulo>=1&&h.modulo<=deFen));
  if(s.solemne)assert.match(s.solemne.fecha,/^2027-0[45]-\d\d$/);
}
console.log('oferta-secciones: OK');
