// guardar_plan en la app: guarda sola el plan que dejó el agente (la base se prueba en main),
// con «Deshacer» y nunca pisa lo que la persona cambió. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const pieza=(f,i)=>{const t=leer(f),a=t.indexOf('\n'+i)+1;assert(a,i);const l=t.slice(a,t.indexOf('\n',a));return /[;}]$/.test(l)?l:t.slice(a,t.indexOf('\n}',a)+2);};
const plan=(id,nombre,nrc,mas={})=>({id,nombre,periodo:'2027-1',creado:'2027-01-01T10:00:00.000Z',diasLibres:[],ramos:[{sigla:'SYN1001',nombre:'Ramo',seccion:1,nrc,profesores:[],otras:[]}],bloques:[{sigla:'SYN1001',dia:'L',modulo:2,tipo:'CLAS',fijo:true}],inscritos:[],diasFijos:1,ventanas:0,...mas});
(async()=>{
  const avisos=[],c=vm.createContext({currentUser:{id:'u'},S:{horariosGuardados:[]},resueltas:[],pintado:0,showToast:(t,e,a)=>avisos.push({t,a}),save(){},proximoRepintarPlanes(){c.pintado++;}});
  vm.runInContext([pieza('src/app/persistencia-y-normalizacion.js','function siglaRamoValida'),pieza('src/app/persistencia-y-normalizacion.js','function copiarHorariosGuardados'),pieza('src/app/persistencia-y-normalizacion.js','function ajustesDePlan'),pieza('src/app/proximo-semestre.js','const PROXIMO_MAX_GUARDADOS'),pieza('src/app/proximo-semestre.js','const PROXIMO_LETRAS_PLAN'),
    'function proximoGuardados(){return S.horariosGuardados;}function propuestaYaAplicada(){return false;}function guardarPropuestaAplicada(id){resueltas.push(id);}',...['function planFirma','function planConAgente','const planesAgenteAvisados','function guardarPlanesAgente'].map(i=>pieza('src/app/planes-agente.js',i))].join('\n'),c);
  let cuenta='u';const llega=(...xs)=>{avisos.length=0;c.resueltas.length=0;c.guardarPlanesAgente(xs.map((x,i)=>({id:'f'+i,tipo:'plan',evaluaciones:x})),cuenta);return avisos;},planes=()=>JSON.parse(JSON.stringify(c.S.horariosGuardados));
  const firma=id=>c.planFirma(c.S.horariosGuardados.find(x=>x.id===id));
  llega({plan:plan('p1','Plan A',1),base:null});
  assert.equal(planes()[0].nombre,'Plan A');assert.match(avisos[0].t,/guardó «Plan A»/);assert.deepEqual([...c.resueltas],['f0']);assert.equal(c.pintado,1);
  llega({plan:plan('p1','Plan A',1),base:null});assert.equal(planes().length,1);assert.equal(avisos.length,0,'si ya está, ni se nota');
  avisos.length=0;llega({plan:plan('p2','Plan A',2),base:null});assert.equal(planes()[1].nombre,'Plan B','el nombre ocupado pasa a la letra libre');
  avisos[0].a.alTocar();assert.deepEqual(planes().map(x=>x.id),['p1'],'Deshacer saca solo el nuevo');
  cuenta='otra';llega({plan:plan('p9','Ajeno',9),base:null});assert.equal(planes().length,1,'el plan de otra sesión no entra');cuenta='u';
  // editar: conserva el nombre que le puso la persona y lo inscrito que no cambió
  c.S.horariosGuardados=[plan('p1','El bueno',1,{inscritos:['SYN1001']})];let base=firma('p1');
  llega({plan:plan('p1','Plan A',1,{creado:'2027-01-02T10:00:00.000Z'}),base});assert.equal(planes()[0].nombre,'El bueno');assert.deepEqual(planes()[0].inscritos,['SYN1001']);
  base=firma('p1');llega({plan:plan('p1','Otro',7),base,renombra:true});assert.equal(planes()[0].nombre,'Otro');assert.deepEqual(planes()[0].inscritos,[],'otra sección no está inscrita');
  avisos[0].a.alTocar();assert.equal(planes()[0].ramos[0].nrc,1,'Deshacer vuelve al de antes');
  // la persona lo cambió después de que el agente lo leyó: manda lo suyo
  llega({plan:plan('p1','Otro',8),base:'vieja'});assert.equal(planes()[0].ramos[0].nrc,1);assert.match(avisos[0].t,/dejamos el tuyo/);assert.equal(c.resueltas.length,1);
  // sin lugar: queda esperando y se avisa una vez
  c.S.horariosGuardados=[1,2,3,4].map(n=>plan('q'+n,'Plan '+n,n));
  llega({plan:plan('n','Plan A',5),base:null});assert.equal(planes().length,4);assert.match(avisos[0].t,/ya tienes 4 planes/);assert.equal(c.resueltas.length,0);llega({plan:plan('n','Plan A',5),base:null});assert.equal(avisos.length,0);
  c.S.horariosGuardados=[];llega({plan:{id:'x'}},null,{plan:plan('a','Plan A',1)},{plan:plan('b','Plan B',2)});assert.equal(planes().length,2);assert.match(avisos[0].t,/2 planes/);
  avisos[0].a.alTocar();assert.equal(planes().length,0);
  console.log('PASS agente-planes: guardado en la app, conflicto y Deshacer');
})().catch(e=>{console.error(e);process.exit(1);});
