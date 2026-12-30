// Notas pegadas desde Excel: leer celdas, calzar con la pauta propia del ramo
// y guardar sin pisar nada. Ramos, siglas y notas INVENTADOS.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const elementos={};
function elemento(){return {innerHTML:'',textContent:'',value:'',disabled:false,checked:true,dataset:{},style:{setProperty(){}},
  classList:{add(){},remove(){},contains(){return true}},addEventListener(){},appendChild(){},focus(){},
  setAttribute(){},removeAttribute(){},querySelector(){return null}};}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>elementos[id]||(elementos[id]=elemento()),querySelector:()=>elemento(),querySelectorAll:()=>[],
    createElement:elemento,addEventListener(){},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},
  location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','herramientas.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
// Sync y pantallas viven en otros bundles: acá basta con que no fallen.
for(const f of ['syncToCloud','renderHome','closeModal','openModal','showToast'])if(typeof ctx[f]!=='function')ctx[f]=()=>{};
const run=c=>vm.runInContext(c,ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const plano=v=>JSON.parse(JSON.stringify(v));
const extraer=t=>plano(ctx.excelExtraer(t));
const T='\t';

const cat=(id,nombre,peso,extra={})=>({id,nombre,peso,ponderaNotas:false,directNota:true,notas:[],...extra});
const ramos=()=>[
  {id:'r1',nombre:'Cálculo Inventado',sigla:'TST1001',categorias:[cat('c11','Interrogación 1',20),cat('c12','Interrogación 2',20),cat('c13','Examen',40),cat('c14','Laboratorio',20,{slots:3})]},
  {id:'r2',nombre:'Física Ficticia',sigla:'QQQ2002',categorias:[cat('c21','Controles',30,{slots:4}),cat('c22','Prueba 1',30),cat('c23','Prueba 2',40)]},
];
const calzar=(texto,rs)=>plano(ctx.excelCalzar(ctx.excelExtraer(texto),rs));

console.log('\nLeer celdas pegadas');
{
  const larga=extraer(['Ramo'+T+'Evaluación'+T+'Nota','Cálculo Inventado'+T+'I1'+T+'5,4','Física Ficticia'+T+'C2'+T+'6.1'].join('\n'));
  chk('forma larga: ramo, evaluación y nota',larga.length===2&&larga[0].ramo==='Cálculo Inventado'&&larga[0].evaluacion==='I1'&&larga[0].valor===5.4&&larga[1].valor===6.1);
  const bloques=extraer(['Cálculo Inventado','I1'+T+'5,4','Examen'+T+'4,0','','Física Ficticia','Prueba 1'+T+'3,8'].join('\n'));
  chk('bloques: el título manda sobre las filas de abajo',bloques.length===3&&bloques[1].ramo==='Cálculo Inventado'&&bloques[2].ramo==='Física Ficticia');
  const ancha=extraer(['Ramo'+T+'I1'+T+'I2'+T+'Examen','Cálculo Inventado'+T+'5,4'+T+''+T+'6,0','Física Ficticia'+T+'4,1'+T+'4,4'].join('\n'));
  chk('ancha: el encabezado da las evaluaciones',ancha.length===4&&ancha[1].evaluacion==='Examen'&&ancha[1].valor===6&&ancha[3].ramo==='Física Ficticia');
  const varias=extraer('Laboratorio'+T+'5,0'+T+'6,2'+T+'5,8');
  chk('varias notas de lo mismo en una fila',varias.length===3&&varias.every(n=>n.evaluacion==='Laboratorio'&&n.ramo===null));
  chk('con punto y coma también',extraer('Cálculo Inventado;I1;5,4').length===1);
  const ruido=extraer(['I1'+T+'20%'+T+'5,4','I2'+T+'54','Examen'+T+'0,4','Fecha'+T+'12/10'].join('\n'));
  chk('porcentajes, enteros de dos cifras y fechas no son notas',ruido.length===1&&ruido[0].valor===5.4);
  chk('notas fuera de 1 a 7 no entran',extraer('I1'+T+'8,0\nI2'+T+'0,5').length===0);
  chk('texto vacío',extraer('').length===0&&extraer(null).length===0);
}

console.log('\nCalzar evaluaciones');
{
  const k=t=>plano(ctx.excelClave(t));
  chk('«I1» es interrogación 1',JSON.stringify(k('I1'))==='{"tipo":"interrogacion","numero":1}');
  chk('«Int. 2» e «Interrogación 2» son lo mismo',JSON.stringify(k('Int. 2'))===JSON.stringify(k('Interrogación 2')));
  chk('«Controles» es control sin número',JSON.stringify(k('Controles'))==='{"tipo":"control","numero":null}');
  chk('«Ex» es examen',k('Ex').tipo==='examen');
  chk('una «s» sola no es solemne',k('S').tipo!=='solemne');
  const rs=ramos();
  const c=calzar(['Cálculo Inventado'+T+'I1'+T+'5,4','Cálculo Inventado'+T+'Ex'+T+'4,5','Cálculo Inventado'+T+'Lab 2'+T+'6,0'].join('\n'),rs);
  chk('I1 va a Interrogación 1',c[0].estado==='lista'&&c[0].catId==='c11');
  chk('Ex va a Examen',c[1].catId==='c13');
  chk('Lab 2 va a la casilla 2 de Laboratorio',c[2].catId==='c14'&&c[2].casilla===2);
  const fuera=calzar(['Cálculo Inventado'+T+'Lab 4'+T+'6,0','Cálculo Inventado'+T+'Lab 0'+T+'5,0'].join('\n'),rs);
  chk('las casillas 4 y 0 de un grupo de 3 quedan para asignar',fuera.every(n=>n.estado==='sin_evaluacion'));
  chk('guardar el borrador sin resolver no cambia ninguna casilla',ctx.excelAplicar(fuera,rs).puestas===0&&rs[0].categorias[3].notas.length===0);
  const c03=calzar('Cálculo Inventado'+T+'Lab 03'+T+'6,0',rs)[0];
  chk('Lab 03 sigue calzando con la casilla 3',c03.catId==='c14'&&c03.casilla===3);
  const f=calzar('Física Ficticia'+T+'C3'+T+'6,5',rs);
  chk('C3 va a la casilla 3 de Controles',f[0].catId==='c21'&&f[0].casilla===3);
  const sin=calzar('Cálculo Inventado'+T+'Tarea extra'+T+'7,0',rs);
  chk('lo que no calza queda para elegir',sin[0].estado==='sin_evaluacion'&&sin[0].ramoId==='r1');
  chk('I3 no existe: no se inventa',calzar('Cálculo Inventado'+T+'I3'+T+'5,0',rs)[0].estado==='sin_evaluacion');
}

console.log('\nCalzar ramos');
{
  const rs=ramos();
  chk('por sigla',calzar('TST1001'+T+'I1'+T+'5,0',rs)[0].ramoId==='r1');
  chk('sin tildes ni mayúsculas',calzar('CALCULO INVENTADO'+T+'I1'+T+'5,0',rs)[0].ramoId==='r1');
  chk('un nombre más corto que lo contiene',calzar('Física'+T+'Prueba 1'+T+'5,0',rs)[0].ramoId==='r2');
  chk('un ramo que no está',calzar('Química Imaginaria'+T+'I1'+T+'5,0',rs)[0].estado==='sin_ramo');
  chk('sin ramo y con dos ramos: no adivina',calzar('I1'+T+'5,0',rs)[0].estado==='sin_ramo');
  chk('sin ramo y con uno solo: es ese',calzar('I1'+T+'5,0',[rs[0]])[0].ramoId==='r1');
  const dos=[{id:'a',nombre:'Taller Inventado I',categorias:[]},{id:'b',nombre:'Taller Inventado II',categorias:[]}];
  chk('dos parecidos: no adivina',calzar('Taller Inventado'+T+'I1'+T+'5,0',dos)[0].estado==='sin_ramo');
}

console.log('\nGuardar sin pisar');
{
  const rs=ramos();
  rs[0].categorias[0].notas=[{id:'n1',nombre:'Interrogación 1',valor:6.0,peso:1}];
  ctx.__rs=rs;
  const c=ctx.excelCalzar(ctx.excelExtraer(['Cálculo Inventado'+T+'I1'+T+'3,0','Cálculo Inventado'+T+'I2'+T+'5,5',
    'Cálculo Inventado'+T+'Laboratorio'+T+'5,0'+T+'6,0','Física Ficticia'+T+'C2'+T+'4,8'].join('\n')),rs);
  const r=plano(ctx.excelAplicar(c,rs));
  chk('la nota que ya existía se queda como estaba',rs[0].categorias[0].notas.length===1&&rs[0].categorias[0].notas[0].valor===6);
  chk('cuenta cuántas no se tocaron',r.ocupadas===1&&r.puestas===4);
  chk('I2 se guarda',rs[0].categorias[1].notas[0].valor===5.5);
  const lab=rs[0].categorias[3].notas.map(n=>n.slot+':'+n.valor).join(' ');
  chk('dos de Laboratorio sin número: primera y segunda casilla',lab==='0:5 1:6');
  chk('C2 en la casilla 2 de Controles',rs[1].categorias[0].notas[0].slot===1&&rs[1].categorias[0].notas[0].valor===4.8);
  chk('no cambia la pauta',rs[0].categorias.map(x=>x.peso).join()==='20,20,40,20'&&rs[0].categorias.length===4);
  const otra=plano(ctx.excelAplicar(c,rs));
  chk('aplicar de nuevo no pisa: solo llena la casilla libre que quedaba',otra.puestas===1&&rs[0].categorias[1].notas.length===1&&rs[0].categorias[3].notas.length===3);
}

console.log('\nEscala de 0 a 100 (USM)');
{
  const tenantAntes=run('S.tenant');
  run(`S.tenant='usm'`);
  const larga=extraer('Cálculo Inventado'+T+'I1'+T+'62\nCálculo Inventado'+T+'I2'+T+'48');
  chk('USM larga: 62 y 48 son notas',larga.length===2&&larga[0].valor===62&&larga[1].valor===48&&larga[1].evaluacion==='I2');
  const ancha=extraer(['Ramo'+T+'I1'+T+'I2'+T+'Examen','Cálculo Inventado'+T+'62'+T+'48'+T+'70,5'].join('\n'));
  chk('USM ancha: el encabezado da las evaluaciones',ancha.length===3&&ancha[0].valor===62&&ancha[1].valor===48&&ancha[2].valor===70.5);
  const pct=extraer(['I1'+T+'20%'+T+'62','I2'+T+'30%'+T+'48'].join('\n'));
  chk('USM: «20%» sigue sin ser nota',pct.length===2&&pct[0].valor===62&&pct[1].valor===48);
  const conEnc=extraer(['Evaluación'+T+'Ponderación'+T+'Nota','I1'+T+'20'+T+'62','I2'+T+'30'+T+'48'].join('\n'));
  chk('USM: la columna «Ponderación» sin % no es nota',conEnc.length===2&&conEnc[0].valor===62&&conEnc[1].valor===48);
  const sinEnc=extraer(['I1'+T+'30'+T+'62','I2'+T+'30'+T+'48','Examen'+T+'40'+T+'55'].join('\n'));
  chk('USM: sin encabezado, la columna que suma 100 junto a otra nota es ponderación',sinEnc.length===3&&sinEnc.map(n=>n.valor).join()==='62,48,55');
  const suma100=extraer('I1'+T+'62\nI2'+T+'38');
  chk('USM: notas solas que suman 100 siguen siendo notas',suma100.length===2&&suma100[1].valor===38);
  const filaPond=extraer(['Ramo'+T+'I1'+T+'I2','Ponderación'+T+'40'+T+'60','Cálculo Inventado'+T+'62'+T+'48'].join('\n'));
  chk('USM ancha: la fila «Ponderación» no es un ramo',filaPond.length===2&&filaPond.every(n=>n.ramo==='Cálculo Inventado'));
  chk('USM: fuera de 0 a 100 no entra',extraer('I1'+T+'101\nI2'+T+'250').length===0);
  const c=calzar('Cálculo Inventado'+T+'I1'+T+'62',ramos());
  chk('USM: 62 calza con Interrogación 1',c[0].estado==='lista'&&c[0].catId==='c11'&&c[0].valor===62);
  run(`S.tenant=${JSON.stringify(tenantAntes)}`);
  chk('de vuelta en 1 a 7, «54» no es nota',extraer('I2'+T+'54').length===0);
}

console.log('\nPantalla');
{
  run(`S={...S,tenant:'uc',userName:'Persona Sintética',ramos:${JSON.stringify(ramos())},historial:[]}`);
  chk('fuera de la app no se ofrece',run('excelOfertaOnboardingHTML()')==='');
  ctx.window.Capacitor={isNativePlatform:()=>true};
  chk('en la app es un enlace discreto',/class="ob-excel-enlace"/.test(run('excelOfertaOnboardingHTML()')));
  chk('sin ramos con pauta no se ofrece',run(`(()=>{const g=S.ramos;S.ramos=[{id:'x',nombre:'Sin pauta',categorias:[]}];const h=excelOfertaOnboardingHTML();S.ramos=g;return h;})()`)==='');
  delete ctx.window.Capacitor;
  // La caja guarda sus atributos para poder revisar aria-invalid y aria-describedby.
  const conAtributos=()=>{const e=elemento();e.attrs={};e.setAttribute=(k,v)=>{e.attrs[k]=String(v);};e.removeAttribute=k=>{delete e.attrs[k];};return e;};
  elementos['m-excel-texto']=conAtributos();elementos['m-excel-aviso']=elemento();elementos['m-excel-error']=elemento();
  elementos['m-excel-aviso'].textContent='El texto no sale de tu dispositivo.';
  run('abrirNotasDesdeExcel()');
  chk('el formulario trae el error aparte, anunciado',/<p class="calif-error" id="m-excel-error" role="alert"><\/p>/.test(elementos['modal-content'].innerHTML)&&/El texto no sale de tu dispositivo\./.test(elementos['modal-content'].innerHTML));
  elementos['m-excel-texto'].value='Cálculo Inventado\tI1\t5,4\nCálculo Inventado\tTarea extra\t7,0\nQuímica Imaginaria\tI1\t4,0';
  run('revisarNotasDesdeExcel()');
  const html=elementos['modal-content'].innerHTML;
  chk('muestra adónde va cada nota',/Interrogación 1/.test(html)&&/\(I1\)/.test(html)&&/5,4/.test(html));
  chk('lo que no calza se puede asignar',/Elige dónde va/.test(html)&&/<select id="m-excel-cat-1"/.test(html));
  chk('avisa el ramo que no está',/Química Imaginaria/.test(html));
  chk('el botón dice cuántas guarda',/Guardar 1 nota</.test(html));
  run('abrirNotasDesdeExcel(true)');
  const vuelta=elementos['modal-content'].innerHTML;
  chk('«Atrás» conserva lo pegado',/>Cálculo Inventado\tI1\t5,4\nCálculo Inventado\tTarea extra\t7,0\nQuímica Imaginaria\tI1\t4,0<\/textarea>/.test(vuelta));
  chk('y deja «Revisar» activo',!/id="m-excel-leer" disabled/.test(vuelta));
  run('revisarNotasDesdeExcel()');
  run(`asignarNotaExcel(1,'c13')`);
  chk('al asignar, suma al botón',/Guardar 2 notas/.test(elementos['modal-content'].innerHTML));
  const antes=run('JSON.stringify(S.ramos[1])');
  run('guardarNotasDesdeExcel()');
  run('abrirNotasDesdeExcel(true)');
  chk('después de guardar no queda nada pegado',/><\/textarea>/.test(elementos['modal-content'].innerHTML));
  chk('guarda lo revisado',run('S.ramos[0].categorias[0].notas[0].valor')===5.4&&run('S.ramos[0].categorias[2].notas[0].valor')===7);
  chk('no toca otros ramos',run('JSON.stringify(S.ramos[1])')===antes);
  run(`excelTextoPegado='algo de antes'`);
  run('abrirNotasDesdeExcel()');
  chk('abrir desde el enlace parte en blanco',/><\/textarea>/.test(elementos['modal-content'].innerHTML)&&/id="m-excel-leer" disabled/.test(elementos['modal-content'].innerHTML));
  elementos['m-excel-texto'].value='solo texto sin notas';
  run('revisarNotasDesdeExcel()');
  // «hola» no trae notas: el error va en su párrafo y marca la caja.
  elementos['m-excel-texto'].value='hola';
  run('revisarNotasDesdeExcel()');
  const caja=elementos['m-excel-texto'];
  chk('sin notas, explica qué copiar en el párrafo del error',/No encontramos notas/.test(elementos['m-excel-error'].textContent));
  chk('sin notas, la caja queda marcada y enlazada al error',caja.attrs['aria-invalid']==='true'&&/\bm-excel-error\b/.test(caja.attrs['aria-describedby']));
  chk('sin notas, el aviso de privacidad sigue',elementos['m-excel-aviso'].textContent==='El texto no sale de tu dispositivo.');
  caja.value='hola I1';
  run(`alEscribirNotasExcel(document.getElementById('m-excel-texto'))`);
  chk('al escribir se borra el error y la marca',elementos['m-excel-error'].textContent===''&&!('aria-invalid' in caja.attrs)&&caja.attrs['aria-describedby']==='m-excel-aviso');
  chk('al escribir, «Revisar» se habilita',elementos['m-excel-leer'].disabled===false);
  chk('el aviso de privacidad sigue después de escribir',elementos['m-excel-aviso'].textContent==='El texto no sale de tu dispositivo.');
  // Sin la columna del ramo, con dos o más ramos, no se sabe de cuál son.
  elementos['m-excel-texto'].value='I1\t5,4\nI2\t6,1';
  run('revisarNotasDesdeExcel()');
  const sinCol=elementos['modal-content'].innerHTML;
  chk('sin columna de ramo: no dice «Sin ramo»',!/Sin ramo/.test(sinCol)&&!/No encontramos este ramo/.test(sinCol));
  chk('sin columna de ramo: dice de cuántas notas no sabemos el ramo',/No sabemos de qué ramo son estas 2 notas: copia también la columna con el nombre del ramo\./.test(sinCol));
  elementos['m-excel-texto'].value='I1\t5,4';
  run('revisarNotasDesdeExcel()');
  chk('sin columna de ramo, una nota: en singular',/No sabemos de qué ramo es esta nota:/.test(elementos['modal-content'].innerHTML));
  elementos['m-excel-texto'].value='Química Imaginaria\tI1\t4,0\nQuímica Imaginaria\tI2\t5,0';
  run('revisarNotasDesdeExcel()');
  const otro=elementos['modal-content'].innerHTML;
  chk('ramo con nombre que no existe: el mensaje de siempre',/No encontramos este ramo en tu semestre, así que no se agregan sus 2 notas: Química Imaginaria\./.test(otro)&&!/No sabemos de qué ramo/.test(otro));
  elementos['m-excel-texto'].value='Cálculo Inventado\tLab 4\t6,0';
  run('revisarNotasDesdeExcel()');
  const fuera=elementos['modal-content'].innerHTML;
  chk('la revisión muestra Lab 4 para elegir y no habilita el guardado',/Elige dónde va/.test(fuera)&&/Lab 4/.test(fuera)&&/class="btn-confirm" disabled/.test(fuera));

  // Elegir, corregir y arrepentirse, sin perder el select ni el foco.
  run(`S.ramos=${JSON.stringify(ramos())}`);
  elementos['m-excel-texto'].value='Cálculo Inventado\tI1\t5,4\nCálculo Inventado\tTarea extra\t7,0\nCálculo Inventado\tTrabajo raro\t6,0';
  run('revisarNotasDesdeExcel()');
  let foco=null;
  const paso=(i,catId)=>{
    foco=null;
    for(const k of [1,2])elementos['m-excel-cat-'+k]={...elemento(),focus(){foco='m-excel-cat-'+k;}};
    run(`asignarNotaExcel(${i},'${catId}')`);
    const h=elementos['modal-content'].innerHTML,[arriba,abajo='']=h.split('Elige dónde va');
    const sel=(abajo.match(new RegExp(`<select id="m-excel-cat-${i}"[\\s\\S]*?</select>`))||[''])[0];
    return {h,arriba,sel,marcadas:[...sel.matchAll(/<option value="([^"]*)" selected>/g)].map(m=>m[1]).join()};
  };
  let p=paso(1,'c12');
  chk('al elegir, el select sigue con la opción marcada',!!p.sel&&p.marcadas==='c12');
  chk('la elegida no se repite arriba',!/Tarea extra/.test(p.arriba)&&/\(I1\)/.test(p.arriba));
  chk('al elegir, el botón la cuenta y el foco sigue en su select',/Guardar 2 notas/.test(p.h)&&foco==='m-excel-cat-1');
  p=paso(1,'c13');
  chk('se puede cambiar a otra evaluación',p.marcadas==='c13'&&/Guardar 2 notas/.test(p.h)&&foco==='m-excel-cat-1');
  p=paso(2,'c12');
  chk('la segunda se elige sin tocar la primera',p.marcadas==='c12'&&/value="c13" selected/.test(p.h)&&/Guardar 3 notas/.test(p.h)&&foco==='m-excel-cat-2');
  p=paso(2,'');
  chk('«No agregar» la deja fuera, con su select y el foco',!!p.sel&&p.marcadas===''&&/Guardar 2 notas/.test(p.h)&&foco==='m-excel-cat-2');
  const trackAntes=ctx.track;let evento=null;
  ctx.track=(nombre,datos)=>{if(nombre==='notas_excel_guardadas')evento=plano(datos);};
  run('guardarNotasDesdeExcel()');
  ctx.track=trackAntes;
  chk('guarda en la última evaluación elegida',run('S.ramos[0].categorias[2].notas[0].valor')===7&&run('S.ramos[0].categorias[1].notas.length')===0);
  chk('el evento cuenta solo las que siguen asignadas',!!evento&&evento.asignadas===1&&evento.notas===2&&evento.sin_calce===1);
  elementos['m-excel-texto'].value='Cálculo Inventado\tTarea extra\t7,0';
  run('revisarNotasDesdeExcel()');
  p=paso(0,'c13');
  chk('si ninguna calzó sola, se sigue diciendo al elegir a mano',/Ninguna nota calzó sola/.test(p.h)&&/Guardar 1 nota</.test(p.h)&&p.marcadas==='c13');
}

console.log(`\n${ok} OK, ${fail} FAIL`);
setImmediate(()=>process.exit(fail?1:0)); // sin esperar los temporizadores de la app
