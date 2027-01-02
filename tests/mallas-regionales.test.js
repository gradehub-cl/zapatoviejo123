// Mallas de universidades regionales y técnicas cargadas en tandas desde las
// fichas públicas de cada carrera (docs/mallas-<u>.md). Lo que no puede pasar:
// que una carrera prometa una malla que no está, que sobre una malla que nadie
// declara, que el archivo no se pida o no se publique, que entren electivos,
// repetidos o restos de la página, o que una malla se cruce a otra universidad.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
  querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const scripts=[];
const ctx={console,setTimeout(){return 1},clearTimeout(){},
  window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:el,createElement:el,addEventListener(){},documentElement:el(),body:el(),
    head:{appendChild:s=>scripts.push(s)},querySelector(){return null},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{hash:'',pathname:'/'},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
const deploy=fs.readFileSync(raiz+'.github/workflows/deploy.yml','utf8');

// Universidad: cuántas mallas, carreras que siguen sin malla y ramos puntuales
// copiados a mano de la ficha [código, semestre, ramo].
const ESPERADO={
  uv:{mallas:67,sin:['Administración Pública'],casos:[
    ['UV-ENFERMERIA',6,null],
    ['UV-LICENCIATURA-FISICA-ASTRONOMIA',4,'Astronomía General'],
    ['UV-LICENCIATURA-FISICA-ASTRONOMIA',7,'Laboratorio de Astronomía'],
    ['UV-MEDICINA-VETERINARIA',5,'Bases Económicas y Administrativas en Medicina Veterinaria'],
    ['UV-MEDICINA',13,'Internado de Pediatría'],
    ['UV-CINE',4,'Taller de Guión 2']]},
  utem:{mallas:31,sin:['Ingeniería Civil Matemática'],casos:[
    ['UTEM-QUIMICA-INDUSTRIAL',1,'Química General I'],
    ['UTEM-QUIMICA-INDUSTRIAL',9,'Radioquímica']]},
  ucsc:{mallas:43,sin:['Ingeniería Civil Electrónica'],casos:[
    ['UCSC-DERECHO',1,'Derecho Romano I'],
    ['UCSC-DERECHO',4,'Fundamentos Teológicos'],
    ['UCSC-MEDICINA',13,'Internado de Urgencia'],
    ['UCSC-LICENCIATURA-HISTORIA',2,'América Siglo XIX']]},
  utal:{mallas:43,sin:['Interpretación y Formación Musical'],casos:[
    ['UTAL-MEDICINA',9,'Ginecología y Obstetricia'],
    ['UTAL-MEDICINA',11,'Internado de Cirugía'],
    ['UTAL-FONOAUDIOLOGIA',2,'Psicolingüística'],
    ['UTAL-ODONTOLOGIA',5,'Clínica Integral de la Infancia y Adolescencia I'],
    ['UTAL-DERECHO',1,'Derecho Político']]},
  uach:{mallas:77,sin:['Interpretación Musical Superior'],casos:[
    ['UACH-MEDICINA',5,'Patología Molecular'],
    ['UACH-MEDICINA',14,'Internado de Psiquiatría'],
    ['UACH-TECNOLOGIA-MEDICA-IMAGENOLOGIA-FISICA-MEDICA',9,'Radioterapia'],
    ['UACH-INGENIERIA-CIVIL-INFORMATICA',8,'Ciberseguridad Aplicada']]},
  ubio:{mallas:40,sin:['Trabajo Social – Concepción','Trabajo Social – Chillán'],casos:[
    ['UBIO-ARQUITECTURA',5,'Diseño en Madera'],
    ['UBIO-MEDICINA',13,'Internado Ginecología y Obstetricia'],
    ['UBIO-INGENIERIA-CIVIL-QUIMICA',6,'Bioprocesos']]},
  upla:{mallas:39,sin:[],casos:[
    ['UPLA-ARQUITECTURA',4,'Sistemas Constructivos'],
    ['UPLA-ENFERMERIA',6,'Enfermería en Gestión Comunitaria'],
    ['UPLA-PEDAGOGIA-EDUCACION-ESPECIAL-DISCAPACIDAD-INTELECTUAL',8,'Sistemas de Apoyo en Contextos Escolares para Estudiantes con Discapacidad Intelectual']]},
  uahc:{mallas:19,casos:[
    ['UAHC-MEDICINA-VETERINARIA',5,'Enfermedades Parasitarias'],
    ['UAHC-ARQUITECTURA',3,'Urbanismo III. Políticas Urbanas en Chile'],
    ['UAHC-DANZA',10,'Evaluación para las Artes']]},
  ufro:{mallas:39,casos:[
    ['UFRO-INGENIERIA-CIVIL-FISICA',1,'Álgebra y Geometría Analítica'],
    ['UFRO-QUIMICA-FARMACIA',11,'Práctica Profesional Controlada'],
    ['UFRO-MEDICINA-2026',10,'Una Salud'],
    ['UFRO-DERECHO',9,'Derecho de los Pueblos Indígenas y Medioambiente'],
    ['UFRO-PEDAGOGIA-CASTELLANO-COMUNICACION',3,'Lingüística Mapuche']]},
  uta:{mallas:4,casos:[
    ['UTA-ENFERMERIA-IQUIQUE',5,'Enfermería en Neonatología'],
    ['UTA-INGENIERIA-CIVIL-ELECTRICA-IQUIQUE',12,'Actividad de Titulación']]},
  uah:{mallas:13,casos:[
    ['UAH-INGENIERIA-COMERCIAL',4,'Marketing I'],
    ['UAH-INGENIERIA-COMERCIAL-ADM',7,'Gestión de Personas II'],
    ['UAH-INGENIERIA-COMERCIAL-ECO',8,'Teoría de Juegos'],
    ['UAH-DERECHO',8,'Derecho Probatorio']]},
  uft:{mallas:9,casos:[
    ['UFT-ACTUACION-CREACION-TEATRAL',5,'Musical Theatre'],
    ['UFT-DIRECCION-GESTION-ARTES-CULINARIAS',8,'Cocina Modernista']]},
  ubo:{mallas:9,casos:[
    ['UBO-MEDICINA',11,'Internado'],
    ['UBO-OBSTETRICIA-PUERICULTURA',6,'Climaterio, Piso Pélvico y Oncología']]},
  umce:{mallas:3,casos:[
    ['UMCE-PEDAGOGIA-QUIMICA',7,'Bioquímica'],
    ['UMCE-PEDAGOGIA-ARTES-VISUALES',9,'Práctica Final: Educación Artística y Territorio Escolar']]},
  udec:{mallas:16,casos:[
    ['UDEC-ASTRONOMIA',8,'Radioastronomía'],
    ['UDEC-BIOLOGIA',6,'Fisiología Vegetal']]},
  ipchile:{mallas:42,casos:[
    ['IPCHILE-KINESIOLOGIA',2,'Atención Básica de Urgencias'],
    ['IPCHILE-KINESIOLOGIA',9,'Internado Profesional'],
    ['IPCHILE-TERAPIA-OCUPACIONAL',2,'Neurociencias Aplicada a la T.O.'],
    ['IPCHILE-TECNICO-ENFERMERIA',5,'Taller de Integración']]},
  inacap:{mallas:77,casos:[
    ['INACAP-ADMINISTRACION-EMPRESAS',4,'Software de Remuneraciones'],
    ['INACAP-ADMINISTRACION-EMPRESAS-VESPERTINA',1,'Economía'],
    ['INACAP-CONTADOR-PUBLICO',8,null]]},
};
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const siglasFijas=new Set(['BIM','ERP']);
let total=0;
for(const [u,e] of Object.entries(ESPERADO)){
  const U=u.toUpperCase(),antes=scripts.length;
  run(`cargarMallasUC('${u}')`);
  assert.equal(scripts.length,antes+1,u+': pide su archivo al elegir la universidad');
  assert.ok(scripts[antes].src.startsWith(`mallas-${u}.js`),u+': '+scripts[antes].src);
  assert.ok(deploy.includes(` mallas-${u}.js `),`deploy.yml publica mallas-${u}.js`);
  vm.runInContext(fs.readFileSync(raiz+`mallas-${u}.js`,'utf8'),ctx);
  const M=run(`MALLAS_${U}_EXTRA`),lista=run(`CARRERAS_DECLARABLES.${u}`).filter(c=>!/^UBB-/.test(c.malla||''));// los dos planes de Civil UBB viven en data.js
  const declaradas=lista.filter(c=>c.malla);
  assert.deepEqual([...declaradas.map(c=>c.malla)].sort(),Object.keys(M).sort(),u+': cada malla tiene su carrera y al revés');
  assert.equal(new Set(declaradas.map(c=>c.malla)).size,declaradas.length,u+': sin mallas compartidas');
  assert.equal(new Set(lista.map(c=>c.n)).size,lista.length,u+': sin nombres de carrera repetidos');
  assert.equal(declaradas.length,e.mallas,u+': cantidad de mallas');
  if(e.sin)assert.deepEqual([...lista.filter(c=>!c.malla).map(c=>c.n)],e.sin,u+': carreras sin malla');
  for(const c of declaradas){
    assert.ok(c.malla.startsWith(U+'-')&&c.malla.length<=80,'código: '+c.malla);
    const m=M[c.malla],sems=Object.keys(m).map(Number),ramos=Object.values(m).flat();
    assert.ok(ramos.length>=6,c.malla+': trae ramos');
    assert.ok(Math.max(...sems)<=(c.semestres||10),c.malla+': ningún semestre pasa la duración');
    assert.ok(sems.every(s=>m[s].length&&m[s].length<=12),c.malla+': semestres de tamaño razonable');
    assert.equal(new Set(ramos.map(norm)).size,ramos.length,c.malla+': sin repetidos');
    for(const r of ramos){
      assert.ok(r.length>1&&r.length<=160&&r===r.normalize('NFC').trim(),c.malla+': '+r);
      assert.doesNotMatch(r,/\s{2}|[*|_<>]|^[a-z]/,c.malla+' trae restos de la página: '+r);
      assert.doesNotMatch(r,/^(electiv|optativ|minor\b|cfg\b|cr[eé]ditos(?! y seguros)|total|semestre|[ivx]+ semestre|\d+°|a[nñ]o \d|descargar|malla)/i,c.malla+': no es un ramo: '+r);
      if(/[A-ZÁÉÍÓÚÑ]{7}/.test(r))assert.ok(siglasFijas.has(r),c.malla+': quedó en mayúsculas: '+r);
    }
  }
  for(const [cod,s,ramo] of e.casos){
    assert.ok(M[cod],'existe '+cod);
    if(ramo)assert.ok(M[cod][s].includes(ramo),`${cod} ${s}.°: ${ramo}`);
    assert.ok(run(`mallaDeCarrera('${u}','${cod}')`),u+': el cargador encuentra '+cod);
    assert.equal(run(`mallaDeCarrera('uandes','${cod}')`),null,cod+' no se cruza con otra universidad');
  }
  total+=declaradas.length;
}
// Siglas de la UCSC (Catálogo de Asignaturas): cada una nombra un ramo de su malla y no se repite en ella.
const SU=run("siglasExtraDe('ucsc')"),MUC=run('MALLAS_UCSC_EXTRA');
assert.deepEqual(Object.keys(SU).sort(),Object.keys(MUC).sort(),'siglas para cada malla UCSC');
for(const [cod,siglas] of Object.entries(SU)){
  const ramos=new Set(Object.values(MUC[cod]).flat());
  for(const [ramo,sigla] of Object.entries(siglas)){assert.ok(ramos.has(ramo),cod+': '+ramo);assert.match(sigla,/^[A-Z]{2,3}\d{3,4}[A-Z]?$/,cod+': '+ramo);}
  assert.equal(new Set(Object.values(siglas)).size,Object.keys(siglas).length,cod+': dos ramos con la misma sigla');
}
assert.equal(SU['UCSC-INGENIERIA-CIVIL-INFORMATICA']['Cálculo en Varias Variables'],'IN1524C');
assert.ok(MUC['UCSC-TRABAJO-SOCIAL'][9].includes('Tesis'),'Trabajo Social recupera su 9.° semestre');
// Prerrequisitos de UFRO, UV y UTEM, de sus decretos de plan: ramos de la misma malla y
// de un semestre anterior. Lo ambiguo del decreto («31-34», «Nivel 7») no se carga.
for(const [u,n] of [['ufro',34],['uv',5],['utem',1]]){
  const R=run(`requisitosExtraDe('${u}')`),M=run(`MALLAS_${u.toUpperCase()}_EXTRA`);
  assert.equal(Object.keys(R).length,n,u+': carreras con prerrequisitos');
  for(const [cod,reqs] of Object.entries(R)){
    const sem={};for(const [s,l] of Object.entries(M[cod]))for(const r of l)sem[r]=+s;
    for(const [ramo,pide] of Object.entries(reqs))for(const p of pide.split(';'))
      assert.ok(sem[p]&&sem[p]<sem[ramo],`${cod}: ${ramo} pide ${p}`);
  }
}
assert.equal(run("requisitosExtraDe('ufro')")['UFRO-INGENIERIA-CIVIL']['Hidráulica'],'Resolución Numérica de Problemas de Ingeniería;Mecánica de Fluidos');
assert.ok(!('Internado en Clínica Animal' in run("requisitosExtraDe('ufro')")['UFRO-MEDICINA-VETERINARIA']),'el decreto no le pone ramos como requisito');
assert.ok(!('Didáctica de la Matemática III' in run("requisitosExtraDe('ufro')")['UFRO-PEDAGOGIA-MATEMATICA']),'«31-34» es ambiguo: no se carga');
const SV=run("siglasExtraDe('uv')"),MUV=run('MALLAS_UV_EXTRA');
assert.equal(Object.keys(SV).length,4,'UV: siglas en cuatro carreras');
for(const [cod,siglas] of Object.entries(SV)){
  const ramos=new Set(Object.values(MUV[cod]).flat());
  for(const [ramo,sigla] of Object.entries(siglas)){assert.ok(ramos.has(ramo),cod+': '+ramo);assert.match(sigla,/^[A-Z]{3,4}\d{3}$/,cod+': '+ramo);}
  assert.equal(new Set(Object.values(siglas)).size,Object.keys(siglas).length,cod+': dos ramos con la misma sigla');
}
// Los planes nuevos solo se ofrecen desde su año; la opción de siempre sigue para todos.
for(const [gen,esta] of [[2025,false],[2027,true]]){
  const ns=run(`carrerasDeclarables('ufro',${gen})`).map(c=>c.n);
  assert.equal(ns.includes('Psicología (plan 2027)'),esta,'plan 2027 para ingreso '+gen);
  assert.ok(ns.includes('Psicología'),'la opción de siempre sigue para ingreso '+gen);
}
// Prerrequisitos de la UBO: cada uno nombra ramos de su misma malla, de un semestre anterior.
const RU=run("requisitosExtraDe('ubo')"),MUB=run('MALLAS_UBO_EXTRA');
assert.deepEqual(Object.keys(RU).sort(),['UBO-INGENIERIA-CIVIL-INDUSTRIAL','UBO-OBSTETRICIA-PUERICULTURA','UBO-PSICOLOGIA','UBO-TRABAJO-SOCIAL']);
for(const [cod,reqs] of Object.entries(RU)){
  const sem={};for(const [n,l] of Object.entries(MUB[cod]))for(const r of l)sem[r]=+n;
  for(const [ramo,pide] of Object.entries(reqs)){
    assert.ok(sem[ramo],cod+': '+ramo);
    for(const p of pide.split(';'))assert.ok(p.startsWith('*')||sem[p]<sem[ramo],`${cod}: ${ramo} pide ${p}`);
  }
}
assert.equal(RU['UBO-INGENIERIA-CIVIL-INDUSTRIAL']['Gestión Estratégica'],'Transformación Digital;Marketing');
// INACAP: siglas y prerrequisitos de su malla digital. En la vespertina y la online
// una casilla trae dos ramos: tienen que entrar los dos.
const SI=run("siglasExtraDe('inacap')"),RI=run("requisitosExtraDe('inacap')"),MI=run('MALLAS_INACAP_EXTRA');
for(const [cod,plan] of Object.entries(MI)){
  const sem={};for(const [n,l] of Object.entries(plan))for(const r of l)sem[r]=+n;
  assert.deepEqual(Object.keys(SI[cod]).sort(),Object.keys(sem).sort(),cod+': cada ramo con su sigla');
  assert.equal(new Set(Object.values(SI[cod])).size,Object.keys(sem).length,cod+': siglas sin repetir');
  for(const x of Object.values(SI[cod]))assert.match(x,/^[A-Z0-9]{5,8}$/,cod+': '+x);
  for(const [ramo,pide] of Object.entries(RI[cod]||{}))for(const q of pide.split(';'))assert.ok(sem[q]<sem[ramo],`${cod}: ${ramo} pide ${q}`);
}
assert.equal(SI['INACAP-ADMINISTRACION-EMPRESAS']['Economía'],'ADC405');
assert.equal(SI['INACAP-ADMINISTRACION-EMPRESAS-VESPERTINA']['Economía'],'AVC405');
assert.equal(RI['INACAP-ADMINISTRACION-EMPRESAS']['Proyecto Integrado'],'Finanzas;Marketing');
console.log(`OK mallas regionales: ${total} mallas de ${Object.keys(ESPERADO).length} universidades`);
