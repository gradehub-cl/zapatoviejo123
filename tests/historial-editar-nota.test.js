// Editar un ramo archivado no puede cambiarle la nota sin que nadie la toque.
// El campo se llenaba con 1 decimal: un 5,14 corregido a mano salía «5,1» y al
// guardar (aunque solo se cambiara la exclusión) quedaba 5,1. Y un promedio
// calculado (sin override) quedaba congelado como override al abrir y guardar.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const app=fs.readFileSync(process.env.GRADEHUB_APP||raiz+'app.js','utf8');
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
// Saca la función contando llaves: varias de formato viven en una sola línea.
const saca=n=>{
  const i=app.indexOf('\nfunction '+n+'(');if(i<0)return '';
  let d=0,j=app.indexOf('{',i);
  for(;j<app.length;j++){if(app[j]==='{')d++;else if(app[j]==='}'&&!--d)break;}
  return app.slice(i,j+1);
};

let html='',escala={min:1,max:7},promedios={};
const attrs={};
const campos={'m-hist-avg':{value:'',addEventListener(){},focus(){},select(){},setAttribute:(k,v)=>{attrs[k]=v;},removeAttribute:k=>{delete attrs[k];}},'m-hist-err':{hidden:true,textContent:''},'m-hist-promedio':{value:''}};
const ctx={
  S:{tenant:'uc',historial:[]},
  document:{getElementById:id=>id==='modal-content'?{set innerHTML(v){html=v;}}:campos[id]||null},
  gh_reglasNota:()=>({grade_scale:escala,passing_grade:escala.max>10?55:4,promedioAcademico:{exclusiones:['educacion_fisica']}}),
  calificacionConceptual:()=>null,
  // Como en la app con el ramo completo: el promedio sale redondeado a la nota
  // oficial, aunque la corrección guardada tenga dos decimales.
  histRamoAvg:r=>typeof r.avgOverride==='number'?(escala.max>10?Math.round(r.avgOverride):Math.round(r.avgOverride*10)/10):(promedios[r.id]??null),
  notaPortalValida:()=>false,abrirNotaOficialHistorial:()=>{},
  esc:v=>String(v),argsAccion:(...a)=>JSON.stringify(a),rangoNotasEtiqueta:()=>'',ejemploNotaEntrada:()=>'',inputModeNota:()=>'decimal',
  selectorExclusionPromedio:()=>'',openModal:()=>{},setTimeout:()=>{},
  avisoErrorNativo:()=>{},recomputeHistGpa:()=>{},save:()=>{},track:()=>{},closeModal:()=>{},renderStats:()=>{},showToast:()=>{}
};
vm.createContext(ctx);
['notaConComa','nfDato','nf','fmtNota','escalaNotas','parseNota','guardarExclusionPromedio',
 'rangoNotasTexto','notaDeEscala','mostrarErrorCampo','limpiarErrorCampo','openEditHistRamoModal','confirmEditHistRamo'].forEach(n=>{
  const src=saca(n);
  if(!src){console.log('  FAIL falta la función '+n);fail++;return;}
  vm.runInContext(src,ctx);
});
const valorCampo=()=>(html.match(/id="m-hist-avg" value="([^"]*)"/)||[])[1];
const abrir=r=>{ctx.S.historial=[{id:'h',label:'2024-1',ramos:[r]}];vm.runInContext("openEditHistRamoModal('h','x')",ctx);campos['m-hist-avg'].value=valorCampo();};
const guardar=()=>vm.runInContext("confirmEditHistRamo('h','x')",ctx);

console.log('=== Una nota corregida a mano con dos decimales se conserva ===');
let r={id:'x',nombre:'Cálculo',avgOverride:5.14};
abrir(r);
chk('el campo trae «5,14», no «5,1»',valorCampo()==='5,14');
guardar();
chk('guardar sin tocar deja 5,14',r.avgOverride===5.14);

console.log('\n=== Un promedio calculado no se congela al abrir y guardar ===');
promedios.x=5.456;r={id:'x',nombre:'Física'};
abrir(r);
chk('el campo trae «5,46»',valorCampo()==='5,46');
campos['m-hist-promedio'].value='educacion_fisica';
guardar();
chk('no crea avgOverride',!('avgOverride' in r));
chk('pero sí guarda la exclusión',r.exclusionPromedio==='educacion_fisica');
campos['m-hist-promedio'].value='';

console.log('\n=== Escribir otra nota sí la corrige ===');
r={id:'x',nombre:'Física'};
abrir(r);campos['m-hist-avg'].value='5,5';guardar();
chk('«5,5» crea el override',r.avgOverride===5.5);
delete promedios.x;

console.log('\n=== Una nota inválida se anuncia y no guarda ===');
r={id:'x',nombre:'Física',avgOverride:5};
abrir(r);campos['m-hist-avg'].value='9';guardar();
chk('no cambia avgOverride',r.avgOverride===5);
chk('muestra el error',campos['m-hist-err'].hidden===false&&/entre/.test(campos['m-hist-err'].textContent));
chk('marca aria-invalid',attrs['aria-invalid']==='true');
chk('el aviso es role="alert" y el campo lo describe',/id="m-hist-err" role="alert"/.test(html)&&/aria-describedby="m-hist-err"/.test(html));
campos['m-hist-avg'].value='5,5';guardar();
chk('corregir a 5,5 guarda',r.avgOverride===5.5);

console.log('\n=== «Restaurar» solo si hay algo que restaurar ===');
r={id:'x',nombre:'Cargado a mano',avgOverride:5.5,categorias:[],origen:{manual:true}};
abrir(r);
chk('un ramo sin evaluaciones ofrece Cancelar',!/resetHistRamoAvg/.test(html)&&/closeModal/.test(html));
vm.runInContext(saca('resetHistRamoAvg')+";resetHistRamoAvg('h','x')",ctx);
chk('y restaurar no le borra su única nota',r.avgOverride===5.5);
r={id:'x',nombre:'Con evaluaciones',avgOverride:5.5,categorias:[{id:'c'}]};
abrir(r);
chk('con evaluaciones se puede restaurar',/resetHistRamoAvg/.test(html));
vm.runInContext("resetHistRamoAvg('h','x')",ctx);
chk('y vuelve al promedio calculado',!('avgOverride' in r));

console.log('\n=== Escala de 0 a 100 (USM) ===');
escala={min:0,max:100};ctx.S.tenant='usm';
r={id:'x',nombre:'Mecánica',avgOverride:62};
abrir(r);
chk('el campo trae «62», no «62,0»',valorCampo()==='62');
guardar();
chk('y guardar deja 62',r.avgOverride===62);
r={id:'x',nombre:'Mecánica',avgOverride:100};
abrir(r);
chk('un 100 cabe en el campo (maxlength 4)',valorCampo()==='100');

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
