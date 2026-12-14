// Ficha académica acumulada en PDF: pdf.js entrega trozos de texto con su
// posición y acá se arman las filas y se leen. Datos sintéticos con la forma
// de la ficha UC; nada de notas, nombres ni RUT reales.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},focus(){},querySelectorAll(){return []},
  value:'',innerHTML:'',textContent:'',dataset:{}};
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},
    documentElement:stub,body:stub,querySelector:()=>stub,querySelectorAll:()=>[]},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},
  setTimeout,clearTimeout};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
run(`S.tenant='uc';`);
let ok=0;
const check=(nombre,fn)=>{fn();ok++;console.log('  OK   '+nombre);};

// Un trozo de texto como lo entrega pdf.js: x e y en transform[4] y [5].
const item=(x,y,str)=>({str,transform:[1,0,0,1,x,y]});
const fila=(y,celdas)=>celdas.map(([x,t])=>item(x,y+(x%3===0?1:0),t)); // y no siempre exacta
const lineas=items=>{ctx.__i=items;return JSON.parse(run('JSON.stringify(lineasDeItemsPdf(__i))'));};
const ficha=ls=>{ctx.__l=ls;return JSON.parse(run('JSON.stringify(leerFichaAcademica(__l))'));};

const items=[
  item(194,734,'FICHA ACADÉMICA ACUMULADA'),
  item(59,678,'Estudiante:'),item(159,678,'Persona Sintética'),
  item(59,663,'Rut:'),item(159,663,'11.111.111-1'),
  ...fila(609,[[43,'SIGLA'],[94,'SEC.'],[126,'CRED.'],[159,'NOMBRE DEL CURSO'],[426,'NOTA(*)'],[475,'SEM.'],[511,'AÑO'],[538,'(**)']]),
  // Desordenados a propósito: pdf.js no promete el orden.
  ...fila(599,[[438,'6.2'],[43,'TST1001'],[98,'4'],[134,'10'],[159,'Ramo Sintético: ¿Uno?'],[482,'1'],[511,'2025']]),
  ...fila(589,[[43,'TST1002'],[100,'1'],[134,'10'],[159,'Ramo Sintético Dos'],[438,'3,4'],[482,'2'],[511,'2025']]),
  ...fila(579,[[43,'TST1003'],[100,'2'],[134,'5'],[159,'Ramo Sintético Tres'],[438,'5.0'],[482,'1'],[511,'2026']]),
  ...fila(569,[[43,'VRA0001'],[100,'1'],[136,'0'],[159,'Taller Sin Créditos'],[482,'1'],[511,'2026']]),
  ...fila(559,[[43,'VRA0002'],[100,'1'],[136,'0'],[159,'Examen Con Letra'],[439,'A'],[482,'1'],[511,'2026']]),
  ...fila(549,[[43,'TST1004'],[136,'10'],[159,'Ramo Convalidado'],[439,'5.5'],[482,'1'],[511,'2026'],[538,'(1)']]),
  ...fila(539,[[43,'TST1005'],[100,'3'],[134,'10'],[159,'Ramo Reprobado Con Letra'],[439,'R'],[482,'1'],[511,'2026']]),
  ...fila(529,[[43,'TST1006'],[100,'1'],[134,'10'],[159,'Ramo De Verano'],[439,'6.0'],[482,'3'],[511,'2026']]),
  item(523,195,'5,36'),item(522,216,'PPA'),
  // Página 2: carga académica actual, sin nota.
  ...fila(600,[[43,'TST2001'],[98,'13'],[134,'10'],[159,'Ramo En Curso'],[482,'2'],[511,'2026']]).map(i=>({...i,transform:[1,0,0,1,i.transform[4],i.transform[5]-1000]})),
];

check('arma una fila por altura, de izquierda a derecha y separada con tabulador',()=>{
  const ls=lineas(items);
  assert.ok(ls.includes('TST1001\t4\t10\tRamo Sintético: ¿Uno?\t6.2\t1\t2025'));
  assert.ok(ls.includes('SIGLA\tSEC.\tCRED.\tNOMBRE DEL CURSO\tNOTA(*)\tSEM.\tAÑO\t(**)'));
  assert.equal(ls[0],'FICHA ACADÉMICA ACUMULADA','de arriba hacia abajo');
});

check('lee sigla, créditos, nota y semestre de cada ramo con nota',()=>{
  const r=ficha(lineas(items));
  assert.deepEqual(r.filas.map(f=>[f.sigla,f.creditos,f.nota,f.periodo]),[
    ['TST1001',10,6.2,'2025-1'],
    ['TST1002',10,3.4,'2025-2'],
    ['TST1003',5,5,'2026-1'],
    ['TST1006',10,6,null],
  ]);
  assert.equal(r.filas[0].nombre,'Ramo Sintético: ¿Uno?');
});

check('no entran convalidados, notas con letra ni ramos sin créditos; se cuentan',()=>{
  // VRA0002 (A), TST1004 (convalidado), TST1005 (R). VRA0001 no tiene nota.
  assert.equal(ficha(lineas(items)).omitidos,3);
});

check('lo que se está cursando (sin nota) no se importa',()=>{
  assert.ok(!ficha(lineas(items)).filas.some(f=>f.sigla==='TST2001'));
});

check('no lee el nombre ni el RUT del encabezado',()=>{
  const r=JSON.stringify(ficha(lineas(items)));
  assert.doesNotMatch(r,/Persona Sintética|11\.111\.111/);
});

check('un semestre desconocido queda sin semestre y la revisión lo bloquea',()=>{
  const verano=ficha(lineas(items)).filas.find(f=>f.sigla==='TST1006');
  ctx.__f=verano;
  assert.equal(run(`bloqueoAvance(__f,[],'2026-2')`),'sin-semestre');
});

check('la misma sigla y semestre no se repite',()=>{
  const l='TST1001\t1\t10\tRamo\t5.0\t1\t2025';
  assert.equal(ficha([l,l]).filas.length,1);
});

check('texto que no es la ficha no produce filas',()=>{
  assert.deepEqual(ficha(['Hola','MAT1610 Cálculo I 5.0','202620 MAT1610']).filas,[]);
});

check('lee la tabla copiada de Mi UC con o sin saltos alrededor de los tabuladores',()=>{
  const encabezado='Sigla\tSección\tCr.\tNombre Curso\tCalif(*)\tSem.\tAño\t(**)';
  const filas=[
    ['TST1001','4','5','Ramo Sintético Uno','6.2','1','2025',''],
    ['TST1001','','10','Ramo Sintético Uno','6,4','2','2025',''],
    ['TST1002','1','10','Ramo Convalidado','5.5','1','2026','(1)'],
    ['TST1003','2','10','Ramo En Curso','','2','2026',''],
    ['TST1004','2','10','Ramo Con Nota Conceptual','P/I','2','2026',''],
  ];
  for(const separador of ['\t','\n\t\n']){
    ctx.__t=['Ficha Académica Acumulada',encabezado,...filas.map(f=>f.join(separador)),
      'Créditos inscritos\t20','PPA\t6.24'].join('\n\n\n');
    const r=JSON.parse(run('JSON.stringify(leerFichaPegada(__t))'));
    assert.deepEqual(r.filas.map(f=>[f.sigla,f.creditos,f.nota,f.periodo]),[
      ['TST1001',5,6.2,'2025-1'],['TST1001',10,6.4,'2025-2']
    ]);
    assert.equal(r.omitidos,2);
  }
});

check('los nombres de las pestañas no confunden el texto del seguimiento con la ficha',()=>{
  ctx.__t='Seguimiento Curricular\nFicha Académica Acumulada\nSem.-Año\tSigla\tCurso realizado\tCr. Aprob.\tCalif.';
  assert.equal(run('leerFichaPegada(__t)'),null);
});

check('pdf.js se sirve desde este dominio y el deploy lo publica',()=>{
  for(const f of ['pdf.min.mjs','pdf.worker.min.mjs','LICENSE.txt'])assert.ok(fs.existsSync(path.join(raiz,'pdf',f)),f);
  const deploy=leer('.github/workflows/deploy.yml');
  for(const f of ['pdf/pdf.min.mjs','pdf/pdf.worker.min.mjs','pdf/LICENSE.txt'])assert.ok(deploy.includes(f),f);
  const src=leer('src/app/ficha-academica.js');
  assert.match(src,/const PDF_BASE='\/pdf\/'/);
  assert.doesNotMatch(src,/https?:\/\//,'ningún CDN ni servidor externo');
});

check('el modal ofrece subir la ficha primero y pegar el avance como alternativa',()=>{
  const html=leer('src/app/avance-curricular.js');
  const subir=html.indexOf('id="m-avance-ficha"'),pegar=html.indexOf('id="m-avance-texto"');
  assert.ok(subir>0&&pegar>subir);
  assert.match(html,/accept="application\/pdf,\.pdf"/);
});

check('el modal da la ruta exacta y el link directo al sistema de avance',()=>{
  run(`S.tenant='uc';`);
  const f=JSON.parse(run('JSON.stringify(AVANCE_CURRICULAR.uc)'));
  assert.equal(f.url,'https://seguimientocurricular.uc.cl/');
  assert.match(f.alternativa,/Información Académica › Avance curricular y Certificados/);
  const html=leer('src/app/avance-curricular.js');
  assert.match(html,/class="avance-pasos"/);
  assert.match(html,/fuente\.pestanaFicha/);
  assert.doesNotMatch(html,/archivoFicha|\bFAA\b/);
});

check('identifica el Seguimiento Curricular por su encabezado',()=>{
  assert.equal(run(`esSeguimientoCurricular(['SEGUIMIENTO\tCURRICULAR','PONTIFICIA UNIVERSIDAD'])`),true);
  assert.equal(run(`esSeguimientoCurricular(['Seguimiento Curricular','FICHA ACADÉMICA ACUMULADA'])`),false);
  assert.equal(run(`esSeguimientoCurricular([])`),false);
});

check('pegar sin notas o un texto ajeno da un aviso distinto',()=>{
  const html=leer('src/app/avance-curricular.js');
  assert.match(html,/No encontramos ramos con nota/);
  assert.match(html,/No reconocimos el texto/);
  assert.match(html,/id="m-avance-texto-aviso" role="status"/);
  // El texto del avance real (forma del PDF, datos inventados) se sigue leyendo.
  ctx.__t=['01\tTST1000\tRamo Sintético Uno\t10\tSí\t202620\tTST1000\tRamo Sintético Uno\t10\t5.4\t\tSí',
    '02\tTST2000\tRamo Sintético Dos\t10\tSí\t202620\tTST2000\tRamo Sintético Dos\t10\t4.0\t\tSí',
    'TST4000\tRamo En Curso\t202622\t10\t1\t12345\tProfesor Ficticio'].join('\n');
  const r=JSON.parse(run('JSON.stringify(leerAvanceCurricular(__t))'));
  assert.deepEqual(r.filas.map(f=>[f.sigla,f.nota,f.periodo]),[['TST1000',5.4,'2026-1'],['TST2000',4,'2026-1']]);
});

check('al terminar el onboarding se ofrece la ficha a estudiantes UC desde su 2.º semestre',()=>{
  const oferta=(sem,tenant='uc',historial=[])=>{ctx.__h=historial;return run(`S.tenant='${tenant}';S.careerSemestre=${sem};S.historial=__h;ofertaFichaOnboardingHTML()`);};
  assert.equal(oferta(1),'','primer semestre: no tiene semestres pasados');
  assert.match(oferta(2),/Carga todos tus semestres pasados de una/,'desde el 2.º semestre ya hay uno pasado');
  assert.match(oferta(3),/Carga todos tus semestres pasados de una/);
  assert.match(oferta(3),/data-accion="openAvanceCurricular"/);
  assert.equal(oferta(3,'uai'),'','solo donde hay lector');
  assert.equal(oferta(3,'uc',[{label:'2025-1',ramos:[]}]),'','quien ya tiene historial no lo necesita');
  run(`S.tenant='uc';S.careerSemestre=1;S.historial=[];`);
});

check('el menú del perfil tiene «Cargar semestres pasados» junto a la calculadora',()=>{
  const html=leer('index.html');
  const calc=html.indexOf('id="um-calculadora"'),ficha=html.indexOf('id="um-ficha"'),archivar=html.indexOf('id="um-archivar"');
  assert.ok(calc>0&&ficha>calc&&archivar>ficha);
  assert.match(html,/id="um-ficha" hidden[^>]*data-accion="umGo" data-args='\["\$fn:openAvanceCurricular"\]'/);
  assert.match(leer('src/app/perfil-menu.js'),/ficha\.hidden=!avanceCurricularDisponible\(\)/);
});

async function probarImportacion(){
  ctx.currentUser={id:'cuenta-sintetica'};
  ctx.document.getElementById=id=>id==='m-avance-ficha'?ctx.__inputFicha
    :id==='modal'?{classList:{contains:c=>c==='open'}}:stub;
  run(`cargarPdfJs=async()=>({});
    lineasDePdf=async()=>__lineasPdf;
    revisarFilasAvance=async filas=>{globalThis.__revisionFicha=filas;};`);
  stub.value='Sigla\tSección\tCr.\tNombre Curso\tCalif(*)\tSem.\tAño\t(**)\nTST1010\t1\t5\tRamo Sintético\t5,6\t2\t2025';
  await run('leerAvancePegado()');
  check('el texto de la ficha llega a la misma revisión que el PDF',()=>{
    assert.equal(ctx.__revisionFicha[0].sigla,'TST1010');
    assert.equal(ctx.__revisionFicha[0].creditos,5);
    assert.equal(ctx.__revisionFicha[0].periodo,'2025-2');
  });
  const subir=async (ls,archivo={})=>{
    ctx.__lineasPdf=ls;
    ctx.__revisionFicha=null;
    ctx.__inputFicha={value:'seleccionado',files:[{name:'Ficha Académica Acumulada.pdf',size:100,type:'application/octet-stream',...archivo}]};
    await run('subirFichaAcademica(__inputFicha)');
  };
  await subir(lineas(items));
  check('un PDF sin FAA y con MIME genérico llega a revisión',()=>{
    assert.equal(ctx.__revisionFicha[0].sigla,'TST1001');
    assert.equal(ctx.__inputFicha.value,'');
  });
  await subir(['FICHA ACADÉMICA ACUMULADA','Distribución que el lector no reconoce'],{name:'SC-renombrado.pdf'});
  check('un formato de ficha sin filas reconocibles explica el problema y ofrece pegar texto',()=>{
    assert.match(stub.textContent,/no encontramos ramos con nota.*pegar la tabla de la ficha/);
    assert.match(stub.textContent,/Seguimiento Curricular/);
    assert.doesNotMatch(stub.textContent,/FAA|Ese PDF es/);
    assert.equal(ctx.__revisionFicha,null);
  });
  await subir(['SEGUIMIENTO CURRICULAR']);
  check('recomienda la otra pestaña cuando el contenido es Seguimiento Curricular',()=>{
    assert.match(stub.textContent,/Ese PDF es el Seguimiento Curricular/);
  });
  await subir([]);
  check('distingue un PDF sin texto de uno cuyo formato no reconoce',()=>{
    assert.match(stub.textContent,/no tiene texto legible/);
  });
  await subir(lineas(items),{name:'texto.txt',type:'text/plain'});
  check('un archivo de texto queda fuera del lector de PDF',()=>{
    assert.equal(ctx.__revisionFicha,null);
    assert.match(stub.textContent,/Elige la Ficha Académica Acumulada en PDF/);
  });
}

async function probarLecturasConcurrentes(){
  const lecturas=new Map(),revisadas=[];
  const antigua='TST9001\t1\t10\tRamo anterior\t5,0\t1\t2025';
  const nueva='TST9002\t1\t10\tRamo nuevo\t6,0\t2\t2025';
  let abierto=true;
  ctx.__leerPdf=archivo=>new Promise(resolve=>lecturas.set(archivo.name,resolve));
  ctx.__guardarRevision=filas=>revisadas.push(Array.from(filas,fila=>fila.sigla));
  ctx.document.getElementById=id=>id==='m-avance-ficha'?ctx.__inputFicha
    :id==='modal'?{classList:{contains:c=>c==='open'&&abierto}}:stub;
  run('lineasDePdf=__leerPdf;cargarCursosUC=async()=>{};renderRevisionAvance=()=>__guardarRevision(avance.filas);');
  const subir=async(nombre,reabrir=false)=>{
    if(reabrir||!ctx.__inputFicha)ctx.__inputFicha={files:[],value:''};
    ctx.__inputFicha.files=[{name:nombre,size:100,type:'application/pdf'}];
    const tarea=run('subirFichaAcademica(__inputFicha)');
    await new Promise(setImmediate);
    assert.ok(lecturas.has(nombre),'comenzó la lectura de '+nombre);
    return {tarea};
  };

  const anterior=await subir('A.pdf',true);
  abierto=false;
  abierto=true;
  const reciente=await subir('B.pdf',true);
  lecturas.get('A.pdf')([antigua]);
  await anterior.tarea;
  lecturas.get('B.pdf')([nueva]);
  await reciente.tarea;
  check('cerrar y reabrir la hoja invalida el PDF de la apertura anterior',()=>{
    assert.deepEqual(revisadas,[['TST9002']]);
  });

  const primerArchivo=await subir('C.pdf',true);
  const reemplazo=await subir('D.pdf');
  lecturas.get('D.pdf')([nueva]);
  await reemplazo.tarea;
  lecturas.get('C.pdf')([antigua]);
  await primerArchivo.tarea;
  check('un archivo nuevo invalida una lectura anterior en el mismo selector',()=>{
    assert.deepEqual(revisadas,[['TST9002'],['TST9002']]);
  });
}

const revisarAvanceReal=run('revisarFilasAvance');
probarImportacion().then(()=>{
  ctx.__revisarAvanceReal=revisarAvanceReal;
  run('revisarFilasAvance=__revisarAvanceReal');
  return probarLecturasConcurrentes();
}).then(()=>console.log(`\nPASS: ${ok}   FAIL: 0`))
  .catch(error=>{console.error(error);process.exitCode=1;});
