// Un semestre entra al historial por dos puertas —archivar el actual o cargar uno
// anterior a mano— y no salía por ninguna. Quien se equivocaba en el año al
// cargarlo quedaba con esa fila para siempre: no se podía renombrar ni borrar, y
// seguía contando en su promedio de carrera. No lanza ningún error; simplemente
// no existe la salida, así que el test la ejerce en vez de mirar el texto.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const app=fs.readFileSync(process.env.GRADEHUB_APP||raiz+'app.js','utf8');
const render=fs.readFileSync(raiz+'render-main.js','utf8');
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const saca=n=>(app.match(new RegExp('\\nfunction '+n+'\\([\\s\\S]*?\\n\\}'))||[''])[0];

// Se arma el mínimo que estas funciones tocan: el estado y los avisos.
let guardados=0,toasts=[],pedidos=[];
const campo={value:'',style:{},focus(){},setAttribute(){},removeAttribute(){},insertAdjacentHTML(){},remove(){}},campos={};
const ctx={
  S:{tenant:'uc',historial:[
    {id:'a',label:'2024-1',manual:true,ramos:[{id:'r1'},{id:'r2'}]},
    {id:'b',label:'2024-2',ramos:[{id:'r3'}]}
  ]},
  save:()=>{guardados++;},track:()=>{},closeModal:()=>{},renderHome:()=>{},renderStats:()=>{},
  showToast:m=>toasts.push(m),
  showConfirm:(t,d,fn)=>{pedidos.push({t,d,fn});},
  esc:v=>String(v),argsAccion:(...a)=>JSON.stringify(a),NOMBRE_MAX:80,COLORS:['#456789'],uid:()=> 'nuevo-'+(++ctx.__uid),__uid:0,
  normName:v=>String(v||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),
  creditosDe:nombre=>nombre==='Taller anterior'?20:null,enfocarEnHoja:el=>{if(el&&el.focus)el.focus();},
  avisoErrorNativo:()=>{},document:{getElementById:id=>campos[id]||campo,querySelectorAll:()=>[]},openModal:()=>{},
  histRamoAvg:r=>typeof r.avgOverride==='number'?r.avgOverride:null,
  nf:(n,d)=>n.toFixed(d==null?1:d),calificacionConceptual:()=>null,
  escalaNotas:()=>({min:1,max:7,aprueba:4,paso:0.1}),notaPortalValida:v=>typeof v==='number'&&v>=1&&v<=7,rangoNotasTexto:()=>'entre 1,0 y 7,0',
  recomputeHistGpa:h=>{const v=h.ramos.map(r=>r.avgOverride).filter(x=>typeof x==='number');h.gpa=v.length?v.reduce((a,b)=>a+b,0)/v.length:null;}
};
vm.createContext(ctx);
['borrarHistorial','pedirBorrarHistorial','confirmRenombrarHist'].forEach(n=>{
  const src=saca(n);
  if(!src){console.log('  FAIL falta la función '+n);fail++;return;}
  vm.runInContext(src,ctx);
});
const corre=expr=>{try{return vm.runInContext(expr,ctx);}catch(e){console.log('  (error) '+e.message);return undefined;}};

console.log('=== Un semestre del historial se puede eliminar ===');
corre("pedirBorrarHistorial('a')");
// Borrar un semestre entero se pregunta antes: son notas de años que nadie va a
// volver a transcribir.
chk('primero pregunta, no borra al toque', pedidos.length===1 && ctx.S.historial.length===2);
chk('el aviso dice cuánto se pierde', /2 ramos/.test(pedidos[0]?.d||'') && /promedio de carrera/.test(pedidos[0]?.d||''));
if(pedidos[0])pedidos[0].fn();
chk('al confirmar, el semestre desaparece', ctx.S.historial.length===1 && !ctx.S.historial.some(h=>h.id==='a'));
chk('y no se lleva a los demás por delante', ctx.S.historial[0]?.id==='b');
chk('queda guardado en disco', guardados===1);

console.log('\n=== Y se le puede corregir de qué semestre es ===');
// El caso real: el año quedó mal al cargarlo. No se escribe de nuevo —cada quien
// escribía lo que se le ocurría— sino que se elige año y período.
['nombreVerano','cortoPeriodo','etiquetaSemestre','parseEtiquetaSemestre','anioActualSemestre',
 'aniosSemestre','selectorSemestreHTML','openRenombrarHistModal','repintarSelectorHistRename',
 'setAnioHistRename','setPeriodoHistRename','confirmRenombrarHist','semester',
 'alternarBuscadorHistRename','limpiarErrorHistRename','agregarRamoHistRename','quitarRamoHistRename',
 'ordenSemestre','insertarEnHistorial','etiquetaHistRename','mostrarErrorCampo','limpiarErrorCampo'].forEach(n=>{
  const src=saca(n);
  if(!src){console.log('  FAIL falta la función '+n);fail++;return;}
  vm.runInContext(src,ctx);
});
vm.runInContext((app.match(/\nconst PERIODOS_SEMESTRE=\[[\s\S]*?\n\];/)||[''])[0],ctx);
// El nombre del verano sale de TENANTS (data.js), como en la app.
vm.runInContext((fs.readFileSync(raiz+'data.js','utf8').match(/\nconst TENANTS=\{[\s\S]*?\n\};/)||[''])[0],ctx);
vm.runInContext((app.match(/\nlet histRename=[^\n]*/)||[''])[0],ctx);
// fmtNota vive en una sola línea: se saca entera, sin buscar la llave final.
vm.runInContext((app.match(/\nfunction fmtNota\([^\n]*/)||[''])[0],ctx);

// Se abre sobre el semestre que ya estaba, para no obligar a elegir de nuevo.
corre("openRenombrarHistModal('b')");
chk('se abre en el semestre que la tarjeta ya tenía',
  corre('histRename.anio')===2024 && corre('histRename.periodo')==='2');
corre("setAnioHistRename('2023')");corre("setPeriodoHistRename('1')");
corre("confirmRenombrarHist('b')");
chk('el semestre elegido queda con la forma de siempre', ctx.S.historial[0]?.label==='2023-1');

console.log('\n=== Y "Editar" también corrige las notas finales ===');
vm.runInContext(saca('parseNota'),ctx);
const b=ctx.S.historial[0];
b.ramos=[{id:'r3',nombre:'Cálculo',avgOverride:4.0},{id:'r4',nombre:'Física'}];
corre("openRenombrarHistModal('b')");
chk('muestra la nota que tiene cada ramo', JSON.stringify(corre('histRename.notas'))==='[{"id":"r3","txt":"4.0"},{"id":"r4","txt":""}]');
campos['m-hist-ren-nota-0']={value:'5,5',focus(){}};
campos['m-hist-ren-nota-1']={value:'',focus(){}};
corre("confirmRenombrarHist('b')");
chk('la nota cambiada queda guardada', b.ramos[0].avgOverride===5.5);
chk('y el promedio del semestre se recalcula', b.gpa===5.5);
// Un archivado que nadie toca sigue saliendo de sus evaluaciones.
chk('un ramo en blanco no queda fijo a mano', !('avgOverride' in b.ramos[1]));
campos['m-hist-ren-nota-0']={value:'9',focus(){}};
corre("openRenombrarHistModal('b')");
corre("confirmRenombrarHist('b')");
// «2o sem 2025», escrito antes del selector: corregir una nota lo renombraba.
b.label='2o sem 2025';campos['m-hist-ren-nota-0']={value:'5,6',focus(){}};
corre("openRenombrarHistModal('b')");corre("confirmRenombrarHist('b')");
chk('corregir una nota no le cambia el nombre al semestre', b.label==='2o sem 2025' && b.ramos[0].avgOverride===5.6);
corre("openRenombrarHistModal('b')");corre("setAnioHistRename('2025')");corre("setPeriodoHistRename('2')");corre("confirmRenombrarHist('b')");
chk('elegir el semestre sí', b.label==='2025-2');
b.label='2023-1';b.ramos[0].avgOverride=5.5;campos['m-hist-ren-nota-0']={value:'9',focus(){}};
corre("openRenombrarHistModal('b')");corre("confirmRenombrarHist('b')");
chk('una nota fuera de escala no se guarda', b.ramos[0].avgOverride===5.5 && /Cálculo/.test(campo.textContent||''));
// Con nota del portal, esa es la que se ve y la que se corrige: avgOverride no la mueve.
b.ramos[1].notaOficial=5.0;
corre("openRenombrarHistModal('b')");
campos['m-hist-ren-nota-0']={value:'',focus(){}};campos['m-hist-ren-nota-1']={value:'5,3',focus(){}};
corre("confirmRenombrarHist('b')");
chk('corregir un ramo con nota del portal cambia esa nota', b.ramos[1].notaOficial===5.3 && !('avgOverride' in b.ramos[1]));
delete b.ramos[1].notaOficial;
for(const k in campos)delete campos[k];

console.log('\n=== Agregar ramos al editar conserva lo que ya estaba ===');
ctx.S.historial.push({id:'otro',label:'2020-2',ramos:[{id:'otro-ramo',nombre:'Otro semestre de prueba',avgOverride:6.4}]});
ctx.S.ramos=[{id:'actual',nombre:'Ramo actual',categorias:[{notas:[{valor:6.2}]}]}];
const actualAntes=JSON.stringify(ctx.S.ramos),otroAntes=JSON.stringify(ctx.S.historial.find(h=>h.id!=='b'));
corre("openRenombrarHistModal('b')");
campos['m-hist-ren-nota-0']={value:'5,8',focus(){}};
campos['m-hist-ren-nota-1']={value:'',focus(){}};
const antesAgregar=JSON.stringify(b);
corre("agregarRamoHistRename(encodeURIComponent('Taller anterior'))");
chk('agregar a la hoja todavía no modifica el semestre',JSON.stringify(b)===antesAgregar&&corre('histRename.nuevos.length')===1);
chk('no borra una nota que se estaba corrigiendo',campos['m-hist-ren-nota-0'].value==='5,8');
chk('conserva los créditos conocidos y no inventa evaluaciones',corre('histRename.nuevos[0].creditos')===20&&JSON.stringify(corre('histRename.nuevos[0].categorias'))==='[]');
corre("agregarRamoHistRename(encodeURIComponent('TALLER ANTERIOR'))");
corre("agregarRamoHistRename(encodeURIComponent('Cálculo'))");
chk('no duplica ramos nuevos ni los que ya estaban',corre('histRename.nuevos.length')===1);
const nuevoId=corre('histRename.nuevos[0].id');
campos['m-hist-ren-nueva-'+nuevoId]={value:'',focus(){}};
corre("setAnioHistRename('2022')");
corre("confirmRenombrarHist('b')");
chk('un ramo nuevo sin nota avisa y no guarda cambios parciales',JSON.stringify(b)===antesAgregar&&/Pon la nota final de Taller anterior/.test(campo.textContent));
campos['m-hist-ren-nueva-'+nuevoId].value='8';
corre("confirmRenombrarHist('b')");
chk('una nota nueva fuera de escala tampoco guarda nada',JSON.stringify(b)===antesAgregar&&/Taller anterior/.test(campo.textContent));
corre('limpiarErrorHistRename()');
chk('al corregir no deja un error anterior visible',campo.textContent===''&&campo.hidden===true);
campos['m-hist-ren-nueva-'+nuevoId].value='6,1';
const guardadosAntes=guardados;
corre("confirmRenombrarHist('b')");
chk('guarda el ramo nuevo en ese semestre con su nota final',b.ramos.length===3&&b.ramos.find(r=>r.id===nuevoId)?.avgOverride===6.1&&b.label==='2022-1');
chk('guarda la corrección anterior en la misma operación',b.ramos[0].avgOverride===5.8&&guardados===guardadosAntes+1);
chk('no toca el semestre actual ni otros semestres',JSON.stringify(ctx.S.ramos)===actualAntes&&JSON.stringify(ctx.S.historial.find(h=>h.id!=='b'))===otroAntes);

corre("openRenombrarHistModal('b')");
corre("agregarRamoHistRename(encodeURIComponent('Electivo sin catálogo'))");
chk('un ramo desconocido queda sin créditos en vez de inventarlos',corre('histRename.nuevos[0].creditos')===null);
const pendienteId=corre('histRename.nuevos[0].id'),antesQuitar=JSON.stringify(b);
corre(`quitarRamoHistRename('${pendienteId}')`);
chk('quitar una fila pendiente no borra ramos guardados',corre('histRename.nuevos.length')===0&&JSON.stringify(b)===antesQuitar);
corre("agregarRamoHistRename(encodeURIComponent('Ramo cancelado'))");
corre("openRenombrarHistModal('b')");
chk('cancelar y volver a abrir descarta únicamente las filas pendientes',corre('histRename.nuevos.length')===0&&JSON.stringify(b)===antesQuitar);
chk('el historial ya no presenta la etiqueta editado',!/hist-edited|Corregido a mano/.test(render));
for(const k in campos)delete campos[k];

console.log('\n=== Quitar ramos guardados se confirma al guardar, no al editar el borrador ===');
const antesRetirar=JSON.stringify(b);
corre("openRenombrarHistModal('b')");
campos['m-hist-ren-nota-0']={value:'5,9',focus(){}};
campos['m-hist-ren-nota-1']={value:'9',focus(){}};
corre("quitarRamoHistRename('r4')");
chk('marcar un ramo guardado todavía no lo borra ni guarda',JSON.stringify(b)===antesRetirar&&corre("histRename.quitados.includes('r4')")===true);
chk('deshabilita solo la nota que se va a quitar y conserva las demás',campos['m-hist-ren-nota-1'].disabled===true&&campos['m-hist-ren-nota-0'].value==='5,9');
corre("quitarRamoHistRename('r4')");
chk('Deshacer recupera la fila y su nota escrita',campos['m-hist-ren-nota-1'].disabled===false&&campos['m-hist-ren-nota-1'].value==='9'&&corre('histRename.quitados.length')===0);
corre("quitarRamoHistRename('r4')");
corre("openRenombrarHistModal('b')");
chk('cancelar y reabrir descarta también las retiradas',corre('histRename.quitados.length')===0&&JSON.stringify(b)===antesRetirar);
corre("quitarRamoHistRename('r4')");
corre("agregarRamoHistRename(encodeURIComponent('Electivo de prueba'))");
const nuevoBorrador=corre('histRename.nuevos[0].id'),pedidosAntes=pedidos.length;
campos['m-hist-ren-nueva-'+nuevoBorrador]={value:'',focus(){}};
corre("confirmRenombrarHist('b')");
chk('valida altas y notas antes de confirmar una baja: nunca guarda parcialmente',pedidos.length===pedidosAntes&&JSON.stringify(b)===antesRetirar);
campos['m-hist-ren-nueva-'+nuevoBorrador].value='6,2';
const guardadosSinConfirmar=guardados;
corre("confirmRenombrarHist('b')");
chk('Guardar pide confirmación explícita con el nombre y lo que se elimina',pedidos.length===pedidosAntes+1&&/Física/.test(pedidos.at(-1).d)&&/notas y evaluaciones/.test(pedidos.at(-1).d)&&JSON.stringify(b)===antesRetirar&&guardados===guardadosSinConfirmar);
const confirmacionVieja=pedidos.at(-1);
corre("openRenombrarHistModal('b')");
confirmacionVieja.fn();
chk('una confirmación vieja no puede borrar desde otra edición',JSON.stringify(b)===antesRetirar);
corre("quitarRamoHistRename('r3')");corre("quitarRamoHistRename('r4')");
corre("agregarRamoHistRename(encodeURIComponent('Cálculo'))");
chk('no sustituye por accidente un ramo retirado con una copia sin sus metadatos',corre('histRename.nuevos.length')===0);
corre("agregarRamoHistRename(encodeURIComponent('Electivo final'))");
const nuevoFinal=corre('histRename.nuevos[0].id'),conservado=b.ramos[2],conservadoAntes=JSON.stringify(conservado);
campos['m-hist-ren-nueva-'+nuevoFinal]={value:'6,2',focus(){}};
const guardadosFinal=guardados;
corre("confirmRenombrarHist('b')");pedidos.at(-1).fn();
chk('confirmar guarda altas y bajas juntas, una sola vez',b.ramos.length===2&&!b.ramos.some(r=>r.id==='r3'||r.id==='r4')&&b.ramos.some(r=>r.id===nuevoFinal&&r.avgOverride===6.2)&&guardados===guardadosFinal+1);
chk('un ramo conservado mantiene id, metadatos y evaluaciones',b.ramos[0]===conservado&&JSON.stringify(conservado)===conservadoAntes);
chk('la baja recalcula el promedio y no cambia otros semestres',Math.abs(b.gpa-6.15)<1e-9&&JSON.stringify(ctx.S.ramos)===actualAntes&&JSON.stringify(ctx.S.historial.find(h=>h.id!=='b'))===otroAntes);
pedidos.at(-1).fn();
chk('doble confirmación no duplica ramos ni escrituras',guardados===guardadosFinal+1&&b.ramos.length===2);
corre("openRenombrarHistModal('b')");
for(const r of [...b.ramos])corre(`quitarRamoHistRename('${r.id}')`);
corre("confirmRenombrarHist('b')");pedidos.at(-1).fn();
chk('se puede dejar un semestre vacío, con promedio nulo y disponible para volver a agregar',b.ramos.length===0&&b.gpa===null&&ctx.S.historial.includes(b));
for(const k in campos)delete campos[k];

// El verano no es "1" ni "2". En la UC se llama TAV; a otra universidad no se le
// presta ese término.
ctx.S.tenant='uc';
chk('en la UC el verano es la TAV', corre("etiquetaSemestre(2024,'v')")==='TAV 2024');
ctx.S.tenant='fen';
chk('en otra universidad se nombra sin pedirle el término prestado a la UC',
  corre("etiquetaSemestre(2024,'v')")==='Verano 2024');

// Ida y vuelta: lo que se guarda se vuelve a leer al reabrir el selector.
ctx.S.tenant='uc';
chk('lo guardado se vuelve a leer', JSON.stringify(corre("parseEtiquetaSemestre(etiquetaSemestre(2022,'v'))"))==='{"anio":2022,"periodo":"v"}');
chk('y también lo que dejó el archivado automático', JSON.stringify(corre("parseEtiquetaSemestre('2025-2')"))==='{"anio":2025,"periodo":"2"}');
// Un semestre cargado a mano antes del selector puede traer cualquier texto: ahí
// no se adivina, se parte del año en curso.
chk('un texto viejo cualquiera no rompe nada', corre("parseEtiquetaSemestre('primero 2024')")===null);

const sel=corre("selectorSemestreHTML(2024,'v','setA','setP')")||'';
chk('el selector ofrece las tres opciones y marca la elegida',
  /Primer semestre/.test(sel) && /Segundo semestre/.test(sel) && /TAV/.test(sel) && /sem-btn sel[\s\S]*TAV/.test(sel));
chk('y ofrece años para atrás, no solo el actual', (corre('aniosSemestre(0)')||[]).length>=10);

// Y el semestre nuevo se elige igual, no se escribe: era el otro lado del mismo
// problema —quien tipeaba mal el año quedaba con esa fila para siempre—.
chk('al cargar un semestre anterior también se elige, no se escribe',
  /<div class="sem-picker" id="m-hist-sem">\$\{selectorSemestreHTML\(histManual\.anio/.test(app) && !/id="m-hist-label"/.test(app));
chk('y lo guardado sale del selector', /const label=etiquetaSemestre\(histManual\.anio,histManual\.periodo\);/.test(app));

console.log('\n=== Se llega a las dos acciones desde el historial ===');
chk('la tarjeta del semestre las ofrece',
  /data-accion="pedirBorrarHistorial" data-args="\$\{argsAccion\(String\(h\.id\)\)\}"/.test(render) && /data-accion="openRenombrarHistModal" data-args="\$\{argsAccion\(String\(h\.id\)\)\}"/.test(render));

console.log('\n=== Un semestre cargado a mano no dice "Sem. undefined" ===');
// No viene de ningún semestre de carrera: el archivado sí trae el número, el
// manual no, y el template lo imprimía igual.
const linea=render.split('\n').find(l=>l.includes('margin-top:3px')&&l.includes('ramosHistorial.length'))||'';
const tpl=linea.slice(linea.indexOf('">')+2, linea.lastIndexOf('</div>'));
const pinta=(cs,n)=>{try{return vm.runInNewContext('`'+tpl+'`',{h:{careerSemestre:cs},ramosHistorial:{length:n}});}catch(e){return '';}};
chk('el manual solo muestra sus ramos', pinta(undefined,3)==='3 ramos');
chk('el archivado sigue mostrando su semestre', pinta(4,3)==='Sem. 4 · 3 ramos');
chk('y un ramo no se escribe en plural', pinta(undefined,1)==='1 ramo');

console.log('\n=== Editar muestra las notas finales como se escribieron ===');
// El campo se llenaba con un decimal: un 5,14 escrito a mano salía «5,1» y en
// la USM un 62 salía «62,0». Quien lo retocaba desde ahí cambiaba una nota que
// no escribió. Como en la app: la nota del portal manda y el promedio sale
// redondeado a la nota oficial.
{
  const nfAntes=ctx.nf,avgAntes=ctx.histRamoAvg,escalaAntes=ctx.escalaNotas;
  ctx.nf=(n,d)=>n.toFixed(d==null?1:d).replace('.',',');
  ctx.escalaNotas=()=>ctx.S.tenant==='usm'?{min:0,max:100,aprueba:55,paso:1}:{min:1,max:7,aprueba:4,paso:0.1};
  ctx.histRamoAvg=r=>ctx.notaPortalValida(r.notaOficial)?r.notaOficial:typeof r.avgOverride==='number'?(ctx.S.tenant==='usm'?Math.round(r.avgOverride):Math.round(r.avgOverride*10)/10):(r.calculado??null);
  ctx.S.tenant='uc';
  const sem={id:'escritas',label:'2023-2',ramos:[
    {id:'e1',nombre:'Corregido a mano',avgOverride:5.14},
    {id:'e2',nombre:'Del portal',notaOficial:5.14},
    {id:'e3',nombre:'Calculado',calculado:5.456}
  ]};
  ctx.S.historial.push(sem);
  const antes=JSON.stringify(sem);
  corre("openRenombrarHistModal('escritas')");
  chk('una corrección a mano de 5,14 se ve 5,14', corre('histRename.notas[0].txt')==='5,14');
  chk('una nota del portal de 5,14 se ve 5,14', corre('histRename.notas[1].txt')==='5,14');
  chk('el promedio calculado se sigue viendo con un decimal', corre('histRename.notas[2].txt')==='5,5');
  corre('histRename.notas').forEach((n,i)=>{campos['m-hist-ren-nota-'+i]={value:n.txt,focus(){}};});
  const guardadosAntes=guardados;
  corre("confirmRenombrarHist('escritas')");
  chk('abrir y guardar sin tocar no cambia ninguna nota', JSON.stringify(sem)===antes && sem.ramos[0].avgOverride===5.14 && sem.ramos[1].notaOficial===5.14 && !('avgOverride' in sem.ramos[2]) && guardados===guardadosAntes);
  for(const k in campos)delete campos[k];

  ctx.S.tenant='usm';
  const usm={id:'usm',label:'2023-1',ramos:[{id:'u1',nombre:'Ramo USM',avgOverride:62}]};
  ctx.S.historial.push(usm);
  const antesUsm=JSON.stringify(usm);
  corre("openRenombrarHistModal('usm')");
  chk('en la USM un 62 se ve 62, no 62,0', corre('histRename.notas[0].txt')==='62');
  campos['m-hist-ren-nota-0']={value:corre('histRename.notas[0].txt'),focus(){}};
  corre("confirmRenombrarHist('usm')");
  chk('y guardarlo sin tocar lo deja igual, mismo número y tipo', JSON.stringify(usm)===antesUsm && usm.ramos[0].avgOverride===62 && typeof usm.ramos[0].avgOverride==='number');
  for(const k in campos)delete campos[k];
  ctx.S.historial=ctx.S.historial.filter(h=>h!==sem&&h!==usm);
  ctx.S.tenant='uc';ctx.nf=nfAntes;ctx.histRamoAvg=avgAntes;ctx.escalaNotas=escalaAntes;
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
