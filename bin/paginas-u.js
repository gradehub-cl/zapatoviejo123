#!/usr/bin/env node
// Arma /notas-uc, /notas-uchile, /notas-uai, /notas-uandes, /notas-udd y
// /notas-udp: cómo se aprueba, el examen, la asistencia, el PPA y las fechas de
// cada universidad, para quien llega desde Google. Se edita acá y se vuelve a
// correr; tests/paginas-publicas.test.js falla si el HTML quedó atrás.
//
//   node bin/paginas-u.js
//
// Reglas: cada dato sale del reglamento enlazado y lleva su artículo. Lo que el
// reglamento no dice, no se completa. Nunca van ponderaciones ni programas de
// ramos: el catálogo está protegido contra copia (Lucas, 2026-12-15). Las fechas
// vienen de CALENDARIOS_ACADEMICOS, las mismas de la Agenda.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');

const UNIVERSIDADES={
  uc:{
    corto:'UC',nombre:'la UC',largo:'Pontificia Universidad Católica de Chile',
    titulo:'Notas en la UC: con cuánto apruebas, examen y PPA',
    descripcion:'Con qué nota se aprueba un ramo en la UC, qué son la P, la D y la A, cómo se calcula el PPA y cuándo parten las clases y los exámenes de 2027.',
    bajada:'Con cuánto apruebas, qué pasa con el examen y cómo se calcula tu PPA.',
    enCorto:[['Apruebas con','4,0'],['Evaluaciones por ramo','2 o más'],['Entregan tus notas en','15 días hábiles']],
    fuente:{nombre:'Registros Académicos UC',url:'https://registrosacademicos.uc.cl/informacion-para-estudiantes/inscripcion-y-retiro-de-cursos/evaluacion-y-calificacion-de-un-curso/'},
    reglas:[
      ['Aprobar un ramo','Necesitas 4,0 de nota final. Las notas van de 1,0 a 7,0 con un decimal.'],
      ['El examen','La UC no fija una regla general. El programa de cada curso dice cuánto pesa, si pide nota mínima y si te puedes eximir.'],
      ['La asistencia','Tampoco hay un mínimo general. Si el profe exige asistencia, tiene que avisarlo en la primera semana.'],
      ['Los plazos','Cada facultad fija cuándo entrega las notas, con un tope de 15 días hábiles desde la evaluación. Tienes derecho a ver la corrección.'],
      ['Si no pudiste rendir','Con motivos justificados te pueden dejar una P, de pendiente. Dura hasta que empieza el semestre siguiente. Si no la resuelves, te ponen un 1,0 en lo que no rendiste.'],
    ],
    ppa:'Se multiplica cada nota final por sus créditos, se suma todo y se divide por el total de créditos. Entran los ramos aprobados y los reprobados. En los ramos con letra, la D vale 7,0, la A vale 5,0 y la R vale 3,0.',
    dudas:[
      ['¿Me puedo eximir en la UC?','Depende del ramo. No hay una nota de eximición para toda la universidad: búscala en el programa del curso.'],
      ['¿Un ramo reprobado se borra del PPA cuando lo apruebo?','La UC dice que el PPA incluye los cursos aprobados y los reprobados.'],
    ],
  },
  uchile:{
    corto:'U. de Chile',nombre:'Beauchef',largo:'Facultad de Ciencias Físicas y Matemáticas, Universidad de Chile',
    titulo:'Notas en Beauchef: controles, examen y eximición',
    descripcion:'Cuánto pesan los controles y el examen en Beauchef (U. de Chile), con qué promedio te eximes y qué pasa si terminas un ramo con 3,7.',
    bajada:'Cuánto pesan los controles y el examen, y con qué promedio te eximes.',
    aviso:'En la U. de Chile cada facultad tiene su propio reglamento. Este es el de Ingeniería y Ciencias, plan 2019.',
    enCorto:[['Apruebas con','4,0'],['Te eximes con','5,5'],['El examen pesa','40% o 50%']],
    fuente:{nombre:'Reglamento de estudios FCFM, plan 2019',url:'https://ingenieria.uchile.cl/escuela/pregrado/informacion-para-estudiantes/reglamento-de-estudios-plan-2019'},
    reglas:[
      ['Aprobar un ramo','Necesitas 4,0 de nota final, aproximada a la décima.','art. 32'],
      ['Los controles y el examen','Con tres controles o más, los controles pesan 60% y el examen 40%. Con dos o menos, 50% y 50%. Es el esquema tradicional: hay ramos que usan otro.','art. 42'],
      ['Eximirse','Con dos o más controles, te eximes si los rendiste todos y tienes 5,5 de promedio. El profe puede bajarlo hasta 5,0. Tu nota de examen pasa a ser el promedio de los controles.','art. 42'],
      ['Dar el examen igual','Aunque te eximas puedes darlo. Solo cuenta si te sacas más que tu promedio de controles.','art. 42'],
      ['Terminar entre 3,7 y 3,9','El profe tiene que hacerte una evaluación adicional. Con ella puedes quedar en 4,0.','art. 41'],
      ['Si faltas a un control','Sin justificar es un 1,0. Tienes 5 días hábiles para justificar, y el profe dice al inicio del curso cómo se reemplaza esa nota.','arts. 43 a 45'],
    ],
    novatos:[
      ['Prueba recuperativa','En los ramos de primer semestre que define la Escuela hay una prueba recuperativa. Si te va mejor, reemplaza tu nota más baja de esa categoría.','art. 38'],
      ['Repetir un ramo','Puedes repetirlo una vez. En primer año, reprobar el mismo ramo por segunda vez es causal de eliminación, aunque el Decano puede autorizar otra oportunidad.','arts. 29 y 48'],
    ],
    dudas:[
      ['¿Esto sirve para la FEN, Medicina o Derecho?','No. Cada facultad tiene su reglamento y sus reglas de examen. Revisa el de la tuya.'],
      ['¿Cuánto se demoran las notas?','El profe tiene 10 días hábiles para publicarlas en U-Cursos (art. 35).'],
    ],
  },
  uai:{
    corto:'UAI',nombre:'la UAI',largo:'Universidad Adolfo Ibáñez',
    titulo:'Notas en la UAI: examen, asistencia y PPA',
    descripcion:'Con qué nota apruebas en la UAI, si te pueden pedir nota mínima en el examen, cuánta asistencia exigen y qué ramos cuentan en tu PPA.',
    bajada:'Con cuánto apruebas, cuánta asistencia te pueden pedir y qué ramos cuentan en tu PPA.',
    enCorto:[['Apruebas con','4,0'],['Asistencia','hasta 75%'],['Entregan tus notas en','10 días hábiles']],
    fuente:{nombre:'Reglamento de programas de pregrado UAI 2026',url:'https://uai.cdn7pm.net/documentos/reglamento-programas-de-pregrado-2026.pdf'},
    reglas:[
      ['Aprobar un ramo','Necesitas 4,0 de nota final, con un decimal.','arts. 22 y 23'],
      ['El examen','No te pueden exigir una nota mínima en la evaluación final para aprobar. Otras condiciones sí pueden existir, y tienen que estar en el syllabus.','art. 23'],
      ['Si faltas a una prueba','Sin justificar es un 1,0. Tienes 2 días hábiles para justificar por salud. Si te aceptan, el peso de esa prueba pasa al examen, salvo que el syllabus diga otra cosa.','art. 24'],
      ['La asistencia','El profe puede pedir hasta 75%, o más si el Decano lo aprueba. Si no llegas puedes reprobar aunque tengas sobre 4,0, y tu nota final queda en 3,9.','art. 25'],
      ['Pedir recorrección','Tienes 5 días hábiles desde que te entregan la nota, y se pide por escrito.','art. 21'],
      ['Repetir un ramo','Un ramo reprobado se toma en el semestre siguiente en que se dicte. Reprobar el mismo ramo tres veces es causal de eliminación.','arts. 19 y 52'],
    ],
    ppa:'Se pondera por créditos y va con un decimal. Un ramo reprobado deja de contar cuando después lo apruebas. No entran Educación Física, los extraprogramáticos ni los convalidados (art. 28).',
    dudas:[
      ['¿Me puedo eximir en la UAI?','El reglamento no fija una nota de eximición. Si tu ramo la tiene, está en el syllabus.'],
      ['¿Qué diferencia hay entre PPP y PPA?','El PPP es el promedio de un semestre. El PPA junta todo tu plan de estudios.'],
    ],
  },
  uandes:{
    corto:'UAndes',nombre:'la UAndes',largo:'Universidad de los Andes',
    titulo:'Notas en la UAndes: presentación, examen y fechas',
    descripcion:'Qué nota de presentación necesitas para dar examen en la UAndes, cómo se aproxima tu nota final, cuánta asistencia piden y las fechas de 2027.',
    bajada:'Qué necesitas para dar el examen, cómo se aproxima tu nota y cuánta asistencia te piden.',
    enCorto:[['Apruebas con','4,0'],['Para dar examen','3,0'],['Asistencia en primer año','60%']],
    fuente:{nombre:'Reglamento del alumno de pregrado UAndes',url:'https://www.uandes.cl/wp-content/uploads/2026/03/reglamento_alumno_pregrado.pdf'},
    reglas:[
      ['Dar el examen','Necesitas 3,0 de nota de presentación, sin aproximar: con 2,99 no puedes darlo.','art. 27'],
      ['Aprobar un ramo','Necesitas 4,0 de nota final. Cuánto pesa el examen lo define cada carrera.','arts. 22 y 28'],
      ['Cómo se aproxima','Tu nota final se aproxima primero a la centésima y después a la décima. Un 3,945 pasa a 3,95 y termina en 4,0.','art. 22'],
      ['Si faltas a una prueba','Tienes 3 días hábiles para justificar. Lo que no rindes queda con 1,0.','arts. 24 y 26'],
      ['Repetir un ramo','Reprobar el mismo ramo tres veces es causal de eliminación. También lo es tener un promedio bajo 4,0 al final del cuarto semestre.','art. 43'],
    ],
    novatos:[
      ['Asistencia','En primer año necesitas al menos 60% en cada ramo para aprobarlo.','art. 29'],
      ['Botar un ramo','En el primer semestre de tu carrera no se puede. Después puedes eliminar uno por semestre, hasta el 31 de marzo o el 31 de agosto.','art. 14'],
    ],
    ppa:'Se pondera por créditos, con los ramos aprobados y los reprobados. Cuando egresas solo cuenta lo aprobado (art. 31).',
    dudas:[
      ['¿Me puedo eximir en la UAndes?','El reglamento general no habla de eximición. Pregúntalo en tu carrera o míralo en el programa del ramo.'],
    ],
  },
  udd:{
    corto:'UDD',nombre:'la UDD',largo:'Universidad del Desarrollo',
    titulo:'Notas en la UDD: examen mínimo 3,0 y PPA',
    descripcion:'Qué nota mínima piden en el examen de la UDD, cuánto pesa, qué pasa si sacas menos de 3,0, si te puedes eximir y las fechas de 2027.',
    bajada:'Cuánto pesa el examen, qué pasa si sacas menos de 3,0 y si te puedes eximir.',
    enCorto:[['Apruebas con','4,0'],['Mínimo en el examen','3,0'],['El examen pesa','30% a 50%']],
    fuente:{nombre:'Reglamento del alumno regular de pregrado UDD',url:'https://www.udd.cl/dircom/reglamentos/Reglamento-alumno-regular-de-pregrado.pdf'},
    reglas:[
      ['El examen','Tienes que sacar al menos 3,0. Si sacas menos repruebas, y tu nota final es la del examen aunque tuvieras buen promedio. Algunas carreras piden más.','arts. 36 y 37'],
      ['Cuánto pesa','Normalmente entre 30% y 50%. Ninguna otra evaluación puede pesar lo mismo o más que el examen.','art. 35'],
      ['Eximirse','No se puede, salvo ramos que la Vicerrectoría autoriza en casos excepcionales.','art. 36'],
      ['Aprobar un ramo','Necesitas 4,0 de nota final, con un decimal. Hay carreras autorizadas a pedir más.','art. 34'],
      ['La asistencia','Cada carrera decide si pide un mínimo. Si no lo cumples no puedes dar el examen, y tu nota final queda en 1,0.','art. 44'],
      ['Si faltas a una prueba','Queda con 1,0. Por causa mayor puedes justificar dentro de 2 días hábiles, con documentos.','arts. 40 y 41'],
    ],
    novatos:[
      ['Tu primer semestre','Si no apruebas al menos el 40% de los créditos que tomaste, la universidad te propone una entrevista de apoyo.','art. 50'],
      ['Tu primer año','Hay un mínimo de créditos por aprobar en el año. Pregúntalo en tu carrera, porque no llegar es causal de eliminación.','art. 51'],
    ],
    ppa:'Se multiplica cada nota final por sus créditos y se divide por el total de créditos cursados. Puede calcularse con todas las notas o solo con las aprobadas, según para qué se use (art. 48).',
    dudas:[
      ['¿Qué pasa si tengo 6,0 y saco un 2,5 en el examen?','Repruebas con un 2,5. Es la regla del artículo 37: bajo 3,0, la nota del examen es tu nota final.'],
      ['¿Cuánto se demoran las notas?','Máximo 10 días hábiles (art. 43).'],
    ],
  },
  udp:{
    corto:'UDP',nombre:'la UDP',largo:'Universidad Diego Portales',
    titulo:'Notas en la UDP: presentación, examen y asistencia',
    descripcion:'Qué nota de presentación piden para dar examen en la UDP, cuánto puede pesar, cuánta asistencia necesitas en primer año y cómo se aproxima tu nota.',
    bajada:'Qué necesitas para dar el examen, cuánto puede pesar y cuánta asistencia te piden.',
    enCorto:[['Apruebas con','4,0'],['Para dar examen','3,5 o 4,0'],['Asistencia en primer año','70%']],
    fuente:{nombre:'Reglamento del estudiante de pregrado UDP 2026',url:'https://www.udp.cl/cms/wp-content/uploads/2026/07/REGLAMENTO-DEL-ESTUDIANTE-DE-PREGRADO-VF-2026-FINAL.pdf'},
    reglas:[
      ['Dar el examen','Necesitas 3,5 o 4,0 de presentación, según tu carrera. Bajo eso repruebas, y tu nota final es la de presentación.','art. 24'],
      ['Cuánto pesa','Hay al menos tres evaluaciones por ramo, contando el examen. Si el examen es la que más pesa, no puede pasar de 40%.','art. 24'],
      ['Aprobar un ramo','Necesitas 4,0. La nota final sube a la décima desde la centésima 5: un 3,95 es 4,0.','art. 26'],
      ['Eximirse','No hay una regla para toda la universidad. Cada facultad o carrera puede fijar la suya, igual que los exámenes recuperativos.','art. 25'],
      ['Si faltas a una prueba','Sin justificar es un 1,0. Si la justificas, cada carrera decide entre una recuperativa o pasar ese peso al examen, que así puede llegar a 55%.','art. 29'],
      ['No llegar a la asistencia','No puedes dar el examen. Si tu promedio era 4,0 o más, el ramo cuenta como 3,9.','art. 37'],
    ],
    novatos:[
      ['Asistencia','En los ramos de primer y segundo semestre necesitas al menos 70%. Después la fija el programa de cada ramo.','art. 33'],
      ['Repetir un ramo','Reprobar el mismo ramo tres veces es causal de eliminación. También lo es reprobar más de la mitad de los ramos de un año.','art. 38'],
    ],
    dudas:[
      ['¿Cuánto se demoran las notas?','Máximo 10 días hábiles. Además tienes que saber el resultado de una solemne antes de rendir la siguiente (art. 30).'],
      ['¿Cuánto vale un AP en el promedio?','AD vale 7,0, AP vale 5,0 y RP vale 3,0, salvo que tu carrera diga que no tienen equivalencia (art. 27).'],
    ],
  },
};

const ENLACES=Object.entries(UNIVERSIDADES).map(([id,u])=>[id,u.corto]);
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const dia=f=>{const [,m,d]=f.split('-').map(Number);return {d,m:MESES[m-1]};};
function rango({desde,hasta}){
  const a=dia(desde),b=hasta&&dia(hasta);
  return !b?`${a.d} de ${a.m}`:a.m===b.m?`${a.d} al ${b.d} de ${a.m}`:`${a.d} de ${a.m} al ${b.d} de ${b.m}`;
}
function calendarios(){
  const ctx=vm.createContext({});
  return vm.runInContext(leer('src/data/calendarios-academicos.js')+';CALENDARIOS_ACADEMICOS',ctx);
}
function filas(lista){
  return '  <div class="reglas">\n'+lista.map(([t,x,art])=>`    <article class="regla">
      <h3>${t}</h3>
      <div><p>${x}${art?` <span class="art">${art[0].toUpperCase()+art.slice(1)}.</span>`:''}</p></div>
    </article>`).join('\n')+'\n  </div>';
}
function fechas(id){
  const c=calendarios()[id];
  if(!c)return '';
  // Desde marzo: el verano ya pasó para quien entra a la universidad.
  const hitos=c.hitos.filter(h=>h.desde>=c.anio+'-02-15');
  const semestre=(t,l)=>`    <div><h3>${t}</h3><ul class="fechas">\n${l.map(h=>`      <li><time datetime="${h.desde}">${rango(h)}</time><span>${h.texto}</span></li>`).join('\n')}\n    </ul></div>`;
  const corte=hitos.findIndex(h=>/segundo semestre/.test(h.texto)&&h.desde>=c.anio+'-07-15');
  return `
<section class="parte" id="fechas">
  <h2>Fechas ${c.anio}${c.sede?` en ${c.sede}`:''}</h2>
  <div class="semestres">
${semestre('Primer semestre',hitos.slice(0,corte))}
${semestre('Segundo semestre',hitos.slice(corte))}
  </div>
  <p class="pie-tabla"><a href="${c.fuente.url}" target="_blank" rel="noopener">${c.fuente.nombre}</a></p>
</section>
`;
}

// La cabeza, el pie y la medición son los de /nota-examen, para no mantener dos.
function partes(){
  const h=leer('nota-examen.html');
  return {
    ga:h.match(/<!-- Misma medición[\s\S]*?<\/script>\n<script>[\s\S]*?<\/script>/)[0],
    pie:h.match(/<footer class="gh-pie">[\s\S]*?<\/footer>/)[0],
    cab:h.match(/<header class="cab">[\s\S]*?<\/header>/)[0].replace(' aria-current="page"',''),
  };
}
function pagina(id){
  const u=UNIVERSIDADES[id],{ga,pie,cab}=partes(),url='https://gradehub.cl/notas-'+id,og='https://gradehub.cl/og-notas-'+id+'.png';
  const h1='Cómo funcionan las notas en '+u.nombre;
  const datos={'@context':'https://schema.org','@type':'WebPage',name:h1,url,description:u.descripcion,inLanguage:'es-CL',isAccessibleForFree:true,
    about:{'@type':'CollegeOrUniversity',name:u.largo},citation:u.fuente.url,publisher:{'@type':'Organization',name:'GradeHub',url:'https://gradehub.cl/'}};
  return `<!doctype html>
<!-- Generada por bin/paginas-u.js: se edita allá, no acá. -->
<html lang="es-CL">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>${u.titulo} — GradeHub</title>
<meta name="description" content="${u.descripcion}"/>
<meta name="robots" content="index,follow"/>
<script type="application/ld+json">
${JSON.stringify(datos)}
</script>
<link rel="canonical" href="${url}"/>
<meta property="og:title" content="${h1} — GradeHub"/>
<meta property="og:description" content="${u.descripcion}"/>
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="GradeHub"/>
<meta property="og:locale" content="es_CL"/>
<meta property="og:url" content="${url}"/>
<meta property="og:image" content="${og}"/>
<meta property="og:image:secure_url" content="${og}"/>
<meta property="og:image:type" content="image/png"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta property="og:image:alt" content="GradeHub: ${h1.toLowerCase().replace(u.nombre.toLowerCase(),u.nombre)}."/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:image" content="${og}"/>
<meta name="theme-color" content="#080809" media="(prefers-color-scheme: dark)"/>
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"/>
<link rel="icon" href="/icon.svg?v=capas-1" type="image/svg+xml"/>
${ga}
<link rel="stylesheet" href="/calculadoras.css?v=__ASSET_VERSION__">
<link rel="stylesheet" href="/pie.css?v=__ASSET_VERSION__">
</head>
<body>
<div class="wrap">
${cab}

<main>
<div class="calculo portada-u">
  <div>
    <h1>${h1}</h1>
    <p class="bajada">${u.bajada}</p>
    <a class="cta" href="/nota-examen#${id}">Calcular qué necesito en el examen</a>
${u.aviso?`    <p class="nota-campo">${u.aviso}</p>\n`:''}  </div>
  <dl class="res en-corto">
${u.enCorto.map(([k,v])=>`    <div><dt>${k}</dt><dd>${v}</dd></div>`).join('\n')}
  </dl>
</div>

<section class="parte">
  <h2>Las reglas</h2>
${filas(u.reglas)}
</section>
${u.novatos?`
<section class="parte">
  <h2>Si es tu primer año</h2>
${filas(u.novatos)}
</section>
`:''}${u.ppa?`
<section class="parte leer">
  <h2>Cómo se calcula el PPA</h2>
  <p>${u.ppa}</p>
  <a class="secundario" href="/promedio">Calcular mi promedio</a>
</section>
`:''}${fechas(id)}
<section class="parte dudas">
  <h2>Dudas típicas</h2>
${u.dudas.map(([p,r])=>`  <h3>${p}</h3>\n  <p>${r}</p>`).join('\n')}
  <p class="pie-tabla fuente-u">Resumen hecho por GradeHub en diciembre de 2026, sin relación oficial con la universidad. Si algo cambió, manda el original: <a href="${u.fuente.url}" target="_blank" rel="noopener">${u.fuente.nombre}</a>.</p>
</section>

<section class="parte">
  <h2>Otras universidades</h2>
  <nav class="otras" aria-label="Otras universidades">${ENLACES.filter(([x])=>x!==id).map(([x,n])=>`<a class="secundario" href="/notas-${x}">${n}</a>`).join('')}</nav>
</section>

<section class="invita">
  <div><h2>Tus ramos de ${u.nombre}, en un solo lugar</h2><p>Anota tus notas en GradeHub y te dice qué necesitas en lo que te queda para pasar cada ramo.</p></div>
  <a class="cta" id="abrir-gradehub" href="/?desde=calculadora">Abrir GradeHub</a>
</section>
</main>
</div>
${pie}
<script src="/calculadoras.js?v=__ASSET_VERSION__"></script>
<script>
GHCalc.medirSalida(document.getElementById('abrir-gradehub'),'pagina_u_abrir_gradehub');
</script>
</body>
</html>
`;
}
const paginas=()=>Object.fromEntries(Object.keys(UNIVERSIDADES).map(id=>['notas-'+id+'.html',pagina(id)]));

if(require.main===module)for(const [archivo,texto] of Object.entries(paginas())){fs.writeFileSync(path.join(raiz,archivo),texto);console.log(archivo+' al día');}
module.exports={paginas,UNIVERSIDADES};
